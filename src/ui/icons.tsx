import type { MoveId, StatusKind } from "../game/types";

const base = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export function MoveIcon({ move, className = "h-6 w-6" }: { move: MoveId; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...base}>
      {move === "strike" && (<><path d="M4 20 L14 10" /><path d="M8 20 L18 10" opacity=".55" /><path d="M15 4 l1.2 3.2 3.3.4-2.5 2.2.8 3.3-2.8-1.8-2.8 1.8.8-3.3-2.5-2.2 3.3-.4z" /></>)}
      {move === "technique" && (<path d="M12 12 m0 0 a2 2 0 1 1 2 2 a4 4 0 1 1 -4 -4 a6 6 0 1 1 6 6 a8 8 0 0 1 -8 -8" />)}
      {move === "guard" && (<><path d="M12 3 L19.5 6 V11.5 C19.5 16.2 16.4 19.6 12 21 C7.6 19.6 4.5 16.2 4.5 11.5 V6 Z" /><path d="M12 8 V16" opacity=".6" /></>)}
      {move === "focus" && (<><path d="M12 21 C8 21 6 18.2 6 15.4 C6 11.6 9.6 10.4 9.8 6.6 C12.6 8.3 13.2 10.2 13 12 C14.2 11.2 14.8 10 14.9 8.6 C17 10.5 18 12.7 18 15.2 C18 18.4 15.6 21 12 21 Z" /><path d="M12 21 c-1.6 0-2.6-1.2-2.6-2.6 0-1.8 1.8-2.6 2.6-4.2 .8 1.6 2.6 2.4 2.6 4.2 0 1.4-1 2.6-2.6 2.6z" opacity=".6" /></>)}
      {move === "domain" && (<><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5.2" opacity=".7" /><path d="M12 3 V7 M12 17 V21 M3 12 H7 M17 12 H21" /><circle cx="12" cy="12" r="1.3" fill="currentColor" /></>)}
      {move === "ultimate" && (<path d="M12 2.5 L13.8 9 L20.5 7 L15.6 12 L20.5 17 L13.8 15 L12 21.5 L10.2 15 L3.5 17 L8.4 12 L3.5 7 L10.2 9 Z" />)}
      {move === "stunned" && (<><path d="M5 9 L9 7 L8 11 L12 9" /><path d="M12 15 L16 13 L15 17 L19 15" /><circle cx="17" cy="6" r="1.2" /><circle cx="6" cy="17" r="1.2" /></>)}
    </svg>
  );
}

export function StatusIcon({ status, className = "h-3.5 w-3.5" }: { status: StatusKind | "stun" | "domain"; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...base} strokeWidth={2.2}>
      {status === "bleed" && <path d="M12 3 C15 8 18 11 18 14.5 A6 6 0 0 1 6 14.5 C6 11 9 8 12 3 Z" />}
      {status === "burn" && <path d="M12 21 C8 21 6 18.2 6 15.4 C6 11.6 9.6 10.4 9.8 6.6 C12.6 8.3 13.2 10.2 13 12 C14.2 11.2 14.8 10 14.9 8.6 C17 10.5 18 12.7 18 15.2 C18 18.4 15.6 21 12 21 Z" />}
      {status === "weaken" && <><path d="M12 4 V17" /><path d="M6 12 L12 18 L18 12" /></>}
      {status === "stun" && <path d="M13 2 L5 13 H11 L10 22 L19 10 H13 Z" />}
      {status === "domain" && <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="3.5" /></>}
    </svg>
  );
}
