"use client";

/**
 * Data kept in this browser. `initial` gives the made-up examples for a first visit.
 * `onServer` is what the page shows before the browser takes over.
 */
export function browserStore<Data>(key: string, initial: () => Data, onServer: Data) {
  const listeners = new Set<() => void>();
  let current: { data: Data } | null = null;

  function save(data: Data) {
    current = { data };
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch {
      // Storage is blocked or full: changes last until the page is closed.
    }
  }

  function load() {
    try {
      const saved = localStorage.getItem(key);
      if (saved) current = { data: JSON.parse(saved) as Data };
    } catch {
      // Blocked or unreadable: keep what is on screen, or start from the examples.
    }
    if (!current) save(initial());
    return current!.data;
  }

  return {
    read: () => (current ? current.data : load()),
    readOnServer: () => onServer,
    /** Starts from the newest saved data, so another tab's changes are not lost. */
    update(change: (data: Data) => Data) {
      save(change(load()));
      listeners.forEach((l) => l());
    },
    /** The newest saved data, including changes from another tab. */
    latest: load,
    subscribe(listener: () => void) {
      const onStorage = (event: StorageEvent) => {
        if (event.key !== key && event.key !== null) return;
        current = null;
        listener();
      };
      listeners.add(listener);
      window.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", onStorage);
      };
    },
  };
}
