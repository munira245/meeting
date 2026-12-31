"use client";

import { useEffect } from "react";
import { remoteStore, useRemote, useSaving, type SaveResult } from "./remoteStore";
import { rowsOf, supabase } from "./supabase";

export const MESSAGE_MAX = 500;

export type ChatMessage = {
  id: number;
  /** The department that wrote it. */
  from: number;
  /** null after the person deletes their account. */
  senderId: string | null;
  senderName: string;
  text: string;
  sentAt: string;
  deleted: boolean;
};
/** All messages between the person's department and one other, oldest first. */
export type Chat = { department: number; messages: ChatMessage[]; unread: number };

type MessageRow = {
  id: number;
  from_department_id: number;
  to_department_id: number;
  sender_id: string | null;
  sender_name: string;
  message: string;
  sent_at: string;
  deleted_at: string | null;
};
type ReadRow = { department_id: number; last_read_id: number };

const LIMIT = 300;
// New messages arrive at once. This is only for when that connection is down.
const REFRESH_MS = 10_000;

const makeStore = (own: number) =>
  remoteStore<Chat[]>(async () => {
    const [rows, reads] = await Promise.all([
      rowsOf<MessageRow>(
        supabase
          .from("messages")
          .select("id, from_department_id, to_department_id, sender_id, sender_name, message, sent_at, deleted_at")
          .order("id", { ascending: false })
          .limit(LIMIT),
      ),
      rowsOf<ReadRow>(supabase.from("chat_reads").select("department_id, last_read_id")),
    ]);
    const lastRead = new Map(reads.map((r) => [r.department_id, r.last_read_id]));
    // The chat with the newest message comes first.
    const chats = new Map<number, Chat>();
    for (const row of rows) {
      const department = row.from_department_id === own ? row.to_department_id : row.from_department_id;
      let chat = chats.get(department);
      if (!chat) chats.set(department, (chat = { department, messages: [], unread: 0 }));
      const deleted = row.deleted_at !== null;
      if (row.from_department_id !== own && !deleted && row.id > (lastRead.get(department) ?? 0)) chat.unread++;
      chat.messages.unshift({
        id: row.id,
        from: row.from_department_id,
        senderId: row.sender_id,
        senderName: row.sender_name,
        text: row.message,
        sentAt: row.sent_at,
        deleted,
      });
    }
    return [...chats.values()];
  }, REFRESH_MS);

// One for each person, so nobody sees what the last person on this computer had read.
const stores = new Map<string, ReturnType<typeof makeStore>>();

function storeOf(person: string, own: number) {
  let store = stores.get(person);
  if (!store) stores.set(person, (store = makeStore(own)));
  return store;
}

let channels = 0;

export function useChat({ id, department: own }: { id: string; department: number }) {
  const store = storeOf(id, own);
  const { data, failed } = useRemote(store);
  const { busy, save } = useSaving(store);

  useEffect(() => {
    const refresh = () => void store.refresh();
    const channel = supabase
      .channel(`messages-${++channels}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "messages" }, refresh)
      // Also catches up after the connection was lost.
      .subscribe((status) => {
        if (status === "SUBSCRIBED") refresh();
      });
    return () => void supabase.removeChannel(channel);
  }, [store]);

  return {
    chats: data,
    failed,
    busy,
    send: (to: number, text: string) =>
      save(async (): Promise<{ result: SaveResult }> => {
        const { error } = await supabase
          .from("messages")
          .insert({ from_department_id: own, to_department_id: to, message: text.trim() });
        return { result: error ? "failed" : "ok" };
      }),
    remove: (messageId: number) =>
      save(async (): Promise<{ result: SaveResult }> => {
        // Supabase puts in the real time and removes the words.
        const { data: changed, error } = await supabase
          .from("messages")
          .update({ deleted_at: new Date().toISOString() })
          .eq("id", messageId)
          .select("id");
        return { result: error || !changed.length ? "failed" : "ok" };
      }),
  };
}

export async function markChatRead(person: string, department: number, lastId: number) {
  const { error } = await supabase
    .from("chat_reads")
    .upsert({ department_id: department, last_read_id: lastId }, { onConflict: "profile_id,department_id" });
  if (!error) await stores.get(person)?.refresh();
}
