import { useState } from "react";

const KEY = "cbc.howto.v1";

export function useHowTo() {
  const [open, setOpen] = useState(() => {
    try { return localStorage.getItem(KEY) !== "1"; } catch { return false; }
  });
  return {
    open,
    close: () => { setOpen(false); try { localStorage.setItem(KEY, "1"); } catch { /* ignore */ } },
  };
}
