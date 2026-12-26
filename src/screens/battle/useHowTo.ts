import { useState } from "react";

const KEY = "cbc.howto.v3";

export function useHowTo() {
  const [open, setOpen] = useState(() => {
    try { return localStorage.getItem(KEY) !== "1"; } catch { return false; }
  });
  return {
    open,
    show: () => setOpen(true),
    close: () => { setOpen(false); try { localStorage.setItem(KEY, "1"); } catch { /* ignore */ } },
  };
}
