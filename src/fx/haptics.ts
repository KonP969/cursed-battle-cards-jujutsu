let enabled = true;
export const setHapticsEnabled = (on: boolean) => { enabled = on; };

export function buzz(pattern: number | number[]) {
  if (!enabled || typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  try { navigator.vibrate(pattern); } catch { /* unsupported */ }
}
