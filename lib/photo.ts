import type { TextKey } from "./i18n";
import { supabase } from "./supabase";

const SIZE = 320;
const bucket = () => supabase.storage.from("profile-photos");
const pathOf = (personId: string) => `${personId}/photo.jpg`;

/** Cuts the middle square and makes it small. This also drops hidden details, such as where it was taken. */
async function toSmallSquare(file: File) {
  const image = await createImageBitmap(file);
  const side = Math.min(image.width, image.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("No canvas");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, SIZE, SIZE);
  context.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, SIZE, SIZE);
  image.close();
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("No image"))), "image/jpeg", 0.85),
  );
}

async function savePhotoTime(personId: string, photoAt: string | null) {
  const { data, error } = await supabase.from("profiles").update({ photo_at: photoAt }).eq("id", personId).select("id");
  return !error && data.length === 1;
}

type Answer = { photoAt: string | null } | { problem: TextKey };

export async function uploadPhoto(personId: string, file: File): Promise<Answer> {
  let small: Blob;
  try {
    small = await toSmallSquare(file);
  } catch {
    return { problem: "photoUnreadable" };
  }
  const { error } = await bucket().upload(pathOf(personId), small, {
    contentType: "image/jpeg",
    cacheControl: "0",
    upsert: true,
  });
  if (error) return { problem: "saveFailed" };
  const photoAt = new Date().toISOString();
  return (await savePhotoTime(personId, photoAt)) ? { photoAt } : { problem: "saveFailed" };
}

/** Deletes only the file. Works for the person and for the manager. */
export async function deletePhotoFile(personId: string) {
  const { error } = await bucket().remove([pathOf(personId)]);
  return !error;
}

export async function removePhoto(personId: string): Promise<Answer> {
  const ok = (await deletePhotoFile(personId)) && (await savePhotoTime(personId, null));
  return ok ? { photoAt: null } : { problem: "saveFailed" };
}

const loaded = new Map<string, Promise<string>>();

/** An address that only works in this browser tab. A new photo has a new time, so it loads again. */
export function loadPhoto(personId: string, photoAt: string) {
  const key = `${personId} ${photoAt}`;
  let address = loaded.get(key);
  if (!address) {
    address = (async () => {
      const { data, error } = await bucket().download(pathOf(personId), { cacheNonce: photoAt });
      if (error) throw error;
      return URL.createObjectURL(data);
    })();
    loaded.set(key, address);
    // Try again next time.
    address.catch(() => loaded.delete(key));
  }
  return address;
}
