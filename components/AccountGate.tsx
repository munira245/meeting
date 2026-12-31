"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { loadProfile, signOut, type Profile } from "@/lib/account";
import { supabase } from "@/lib/supabase";
import styles from "./AccountGate.module.css";
import { ChatBox } from "./ChatBox";
import { LoadStatus } from "./LoadStatus";

const SIGN_IN = "/signin";
const RETRY_MS = 5000;

type Account = { profile: Profile; setProfile: (profile: Profile) => void };
const AccountContext = createContext<Account | null>(null);

/** The signed-in person. Only for screens behind the gate. */
export function useAccount() {
  const account = useContext(AccountContext);
  if (!account) throw new Error("useAccount needs a signed-in person.");
  return account;
}

/** Shows only the sign-in screen until the person is signed in. Supabase checks every request too. */
export function AccountGate({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  // undefined while we find out, null when nobody is signed in.
  const [user, setUser] = useState<{ id: string; email: string } | null>();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [failed, setFailed] = useState(false);
  const id = user?.id;
  const email = user?.email ?? "";

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) =>
      setUser(session ? { id: session.user.id, email: session.user.email ?? "" } : null),
    );
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!id) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    async function load(userId: string) {
      try {
        const found = await loadProfile(userId, email);
        if (stopped) return;
        setFailed(false);
        // The account was deleted, for example on another device.
        if (found) setProfile(found);
        else await signOut();
      } catch {
        if (stopped) return;
        setFailed(true);
        timer = setTimeout(() => void load(userId), RETRY_MS);
      }
    }
    void load(id);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [id, email]);

  const onSignIn = path === SIGN_IN;
  const goTo = user === null && !onSignIn ? SIGN_IN : user && onSignIn ? "/" : null;
  useEffect(() => {
    if (goTo) router.replace(goTo);
  }, [goTo, router]);

  if (user === null && onSignIn) return children;
  if (user && !onSignIn && profile?.id === user.id)
    return (
      <AccountContext value={{ profile, setProfile }}>
        {children}
        <ChatBox />
      </AccountContext>
    );
  return (
    <main className={styles.waiting}>
      <LoadStatus failed={failed} />
    </main>
  );
}
