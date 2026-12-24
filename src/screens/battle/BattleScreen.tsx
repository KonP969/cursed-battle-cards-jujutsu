import { useEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import { ArrowLeft, CircleHelp, ScrollText, Volume2, VolumeX } from "lucide-react";
import { recommendMove, RECOMMEND_REASON } from "../../game/advice";
import { legalMoves, moveLabel } from "../../game/engine";
import { FLOORS, isBossFloor } from "../../game/tower";
import type { FighterState, MoveId, Side, TurnEvent } from "../../game/types";
import { useGame } from "../../store/game";
import { play } from "../../fx/audio";
import { buzz } from "../../fx/haptics";
import { sleep, useReducedMotion } from "../../fx/motion";
import { CeBar, HpBar } from "../../ui/Bars";
import { MoveIcon, StatusIcon } from "../../ui/icons";
import Talisman from "../../ui/Talisman";
import { INTENT_HINT, moveCost, moveDetail, moveTitle, STATUS_NAME } from "../../copy";
import BlackFlashTiming from "./BlackFlashTiming";
import Overlay, { type OverlayState } from "./Overlays";
import { eventText } from "./eventText";
import HowTo from "./HowTo";
import { useHowTo } from "./useHowTo";

interface Popup { id: number; side: Side; text: string; tone: "dmg" | "bf" | "heal" | "info" | "ce" }

export default function BattleScreen() {
  const battle = useGame((s) => s.battle)!;
  const pending = useGame((s) => s.pending);
  const mode = useGame((s) => s.mode);
  const run = useGame((s) => s.run);
  const sound = useGame((s) => s.save.settings.sound);
  const commitMove = useGame((s) => s.commitMove);
  const finishPlayback = useGame((s) => s.finishPlayback);
  const toggleSetting = useGame((s) => s.toggleSetting);
  const abandonRun = useGame((s) => s.abandonRun);
  const go = useGame((s) => s.go);
  const reduced = useReducedMotion();
  const howTo = useHowTo();

  const shown = pending ? pending.prev : battle;
  const [hp, setHp] = useState<[number, number]>([shown.fighters[0].hp, shown.fighters[1].hp]);
  const [popups, setPopups] = useState<Popup[]>([]);
  const [caption, setCaption] = useState<string>("");
  const [reveal, setReveal] = useState<null | [string, string]>(null);
  const [overlay, setOverlay] = useState<OverlayState | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const [hurt, setHurt] = useState<Side | null>(null);
  const [lunge, setLunge] = useState<Side | null>(null);
  const [timing, setTiming] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const [showLog, setShowLog] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const [lastTurn, setLastTurn] = useState<string | null>(null);
  const popId = useRef(0);

  // keep HP in sync with committed state when idle
  useEffect(() => {
    if (!pending) setHp([battle.fighters[0].hp, battle.fighters[1].hp]);
  }, [battle, pending]);

  const pop = (side: Side, text: string, tone: Popup["tone"]) => {
    const id = ++popId.current;
    setPopups((p) => [...p, { id, side, text, tone }]);
    setTimeout(() => setPopups((p) => p.filter((x) => x.id !== id)), 1150);
  };

  // event playback
  useEffect(() => {
    if (!pending) return;
    let cancelled = false;
    const k = reduced ? 0.45 : 1;
    const wait = (ms: number) => sleep(ms * k);
    (async () => {
      const cur: [number, number] = [pending.prev.fighters[0].hp, pending.prev.fighters[1].hp];
      setHp([...cur]);
      const moves = pending.events.filter((e): e is Extract<TurnEvent, { kind: "move" }> => e.kind === "move");
      setReveal([moves[0]?.label ?? "", moves[1]?.label ?? ""]);
      await wait(620);
      for (const e of pending.events) {
        if (cancelled) return;
        if (e.kind === "move") continue;
        const line = eventText(pending.next, e);
        setCaption(line);
        setLog((l) => [line, ...l].slice(0, 40));
        switch (e.kind) {
          case "damage": {
            const attacker: Side = e.target === 0 ? 1 : 0;
            const dot = e.source === "bleed" || e.source === "burn" || e.source === "domainTick";
            if (!dot) { setLunge(attacker); setTimeout(() => setLunge(null), 220); }
            if (e.blackFlash) {
              setOverlay({ kind: "blackFlash" });
              play("blackFlash");
              buzz([40, 30, 80]);
              await wait(650);
              setOverlay(null);
            }
            cur[e.target] = Math.max(0, cur[e.target] - e.amount);
            setHp([...cur]);
            setHurt(e.target);
            setTimeout(() => setHurt(null), 260);
            pop(e.target, `−${e.amount}`, e.blackFlash ? "bf" : "dmg");
            if (!reduced) shakeScreen(rootRef.current, Math.min(14, 2 + e.amount / 5));
            play(e.amount >= 30 || e.source === "ultimate" ? "heavy" : "hit");
            if (!dot) buzz(e.amount >= 30 ? 45 : 18);
            if (!reduced) await sleep(90); // hit-stop
            await wait(dot ? 380 : 520);
            break;
          }
          case "dodge": pop(e.side, "Unik", "info"); play("dodge"); await wait(480); break;
          case "riposte": pop(e.side, "Riposta!", "info"); play("guard"); await wait(380); break;
          case "focus": pop(e.side, `+${e.gained} energii`, "ce"); play("focus"); await wait(420); break;
          case "status": pop(e.target, STATUS_NAME[e.status], "info"); await wait(380); break;
          case "heal": cur[e.side] += e.amount; setHp([...cur]); pop(e.side, `+${e.amount}`, "heal"); await wait(380); break;
          case "stunned": pop(e.side, "Ogłuszony", "info"); await wait(420); break;
          case "domainOpen": {
            const f = pending.next.fighters[e.side];
            setOverlay({ kind: "domain", fighter: f.def, name: e.name, fromBottom: e.side === 0 });
            play("domain");
            buzz([60, 40, 60, 40, 120]);
            await wait(1800);
            setOverlay(null);
            await wait(150);
            break;
          }
          case "domainClash": {
            setOverlay({ kind: "clash", winner: pending.next.fighters[e.winner].def, loser: pending.next.fighters[e.loser].def });
            play("domain");
            buzz([80, 40, 80]);
            await wait(1700);
            setOverlay(null);
            break;
          }
          case "domainEnd": await wait(320); break;
          case "ko": play("ko"); buzz([100, 60, 200]); await wait(1100); break;
        }
      }
      await wait(220);
      if (cancelled) return;
      const sum = (t: Side) => pending.events.reduce((n, e) => n + (e.kind === "damage" && e.target === t ? e.amount : 0), 0);
      setLastTurn(`Poprzednia tura: zadałeś ${sum(1)}, otrzymałeś ${sum(0)}.`);
      setReveal(null);
      setCaption("");
      finishPlayback();
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pending]);

  const [player, enemy] = shown.fighters;
  const legal = useMemo(() => legalMoves(battle, 0), [battle]);
  const busy = !!pending || timing;
  const special: MoveId = player.def.kit.domain ? "domain" : "ultimate";
  const recommended = !pending && battle.intent && battle.winner === null ? recommendMove(battle) : null;

  const choose = (m: MoveId) => {
    if (busy || !legal.includes(m)) return;
    play("tap");
    if (m === "strike") { setTiming(true); return; }
    commitMove(m, false);
  };

  return (
    <div
      ref={rootRef}
      className="mx-auto flex h-[100dvh] max-w-[560px] flex-col px-3 pt-2"
      style={{ paddingBottom: "calc(10px + var(--safe-b))" }}
    >
      {/* top bar */}
      <header className="flex items-center justify-between gap-2 py-1">
        <button className="grid h-11 w-11 place-items-center rounded text-bone-dim hover:text-bone" onClick={() => setConfirmExit(true)} disabled={!!pending} aria-label="Wyjdź z walki">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="text-center">
          <div className="label">{mode === "tower" && run ? `Piętro ${run.floor}/${FLOORS}${isBossFloor(run.floor) ? " · Boss" : ""}` : "Szybki pojedynek"}</div>
          <div className="font-display text-lg font-bold leading-none tabular">Tura {Math.min(shown.turn, 30)}</div>
        </div>
        <div className="flex">
          <button className="grid h-11 w-11 place-items-center rounded text-bone-dim hover:text-bone" onClick={howTo.show} aria-label="Jak grać">
            <CircleHelp className="h-5 w-5" />
          </button>
          <button className="grid h-11 w-11 place-items-center rounded text-bone-dim hover:text-bone" onClick={() => setShowLog((v) => !v)} aria-label="Kronika walki" aria-expanded={showLog}>
            <ScrollText className="h-5 w-5" />
          </button>
          <button className="grid h-11 w-11 place-items-center rounded text-bone-dim hover:text-bone" onClick={() => toggleSetting("sound")} aria-label={sound ? "Wycisz" : "Włącz dźwięk"}>
            {sound ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </button>
        </div>
      </header>

      <Hud f={enemy} hp={hp[1]} side={1} />

      {/* intent */}
      <IntentCard enemy={enemy} intent={pending ? null : battle.intent} revealed={reveal?.[1] ?? null} />

      {/* arena */}
      <section className="relative my-1 min-h-0 flex-1" aria-label="Arena">
        <Fighter f={enemy} side={1} hurt={hurt === 1} lunge={lunge === 1} popups={popups.filter((p) => p.side === 1)} />
        <Fighter f={player} side={0} hurt={hurt === 0} lunge={lunge === 0} popups={popups.filter((p) => p.side === 0)} />
        <div className="pointer-events-none absolute inset-x-0 top-1/2 z-10 -translate-y-1/2 px-2 text-center" aria-live="polite">
          {reveal && !caption && (
            <div className="mx-auto inline-flex max-w-full flex-col gap-1 rounded bg-ink/80 px-3 py-2 animate-slide-up">
              <span className="font-display text-lg font-bold uppercase text-energy">Ty: {reveal[0]}</span>
              <span className="font-display text-lg font-bold uppercase text-curse-glow">Rywal: {reveal[1]}</span>
            </div>
          )}
          {caption && <p className="mx-auto inline-block rounded bg-ink/80 px-3 py-1.5 font-display text-xl font-bold uppercase leading-tight">{caption}</p>}
        </div>
      </section>

      <Hud f={player} hp={hp[0]} side={0} />

      {/* what to do now */}
      <div className="mt-1.5 min-h-[44px] rounded border border-gold/30 bg-gold/[.06] px-3 py-1.5" aria-live="polite">
        {recommended ? (
          <p className="text-[13px] leading-snug">
            <span className="font-display text-[15px] font-black uppercase tracking-wide text-gold">Twój ruch · </span>
            {RECOMMEND_REASON[recommended]} <span className="text-bone-dim">Złota ramka = polecany ruch.</span>
          </p>
        ) : (
          <p className="text-[13px] leading-snug text-bone-dim">Tura się rozgrywa…</p>
        )}
        {lastTurn && recommended && <p className="text-[12px] leading-snug text-bone-mute">{lastTurn}</p>}
      </div>

      {/* moves */}
      {legal.length === 1 && legal[0] === "stunned" ? (
        <button className="btn-primary mt-2 w-full" disabled={busy} onClick={() => commitMove("stunned", false)}>
          <MoveIcon move="stunned" /> Ogłuszony: oddaj turę
        </button>
      ) : (
        <div className="mt-2 grid grid-cols-6 gap-1.5">
          {(["strike", "technique", "guard", "focus", special] as MoveId[]).map((m, i) => (
            <MoveButton
              key={m}
              f={battle.fighters[0]}
              move={m}
              legal={legal.includes(m)}
              busy={busy}
              wide={i >= 3}
              recommended={recommended === m}
              onClick={() => choose(m)}
            />
          ))}
        </div>
      )}

      {timing && (
        <BlackFlashTiming
          extraWindow={battle.fighters[0].mods.bfWindow}
          onDone={(hit) => { setTiming(false); commitMove("strike", hit); }}
        />
      )}
      {overlay && <Overlay o={overlay} />}
      {howTo.open && <HowTo onClose={howTo.close} />}

      {showLog && (
        <div className="fixed inset-x-0 bottom-0 z-30 mx-auto max-h-[50vh] max-w-[560px] overflow-y-auto rounded-t-lg border-t border-bone/15 bg-ink-2 p-4 shadow-2xl animate-slide-up">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="label">Kronika walki</h2>
            <button className="btn-ghost px-3 text-base" onClick={() => setShowLog(false)}>Zamknij</button>
          </div>
          {log.length === 0 ? <p className="text-sm text-bone-dim">Pierwszy ruch należy do ciebie.</p> : (
            <ol className="space-y-1 text-sm text-bone-dim">{log.map((l, i) => <li key={i} className={i === 0 ? "text-bone" : ""}>{l}</li>)}</ol>
          )}
        </div>
      )}

      {confirmExit && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-ink/70 p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="exit-title">
          <div className="panel w-full max-w-sm p-5 animate-slide-up">
            <h2 id="exit-title" className="font-display text-2xl font-black uppercase">{mode === "tower" ? "Porzucić wyprawę?" : "Opuścić pojedynek?"}</h2>
            <p className="mt-1 text-sm text-bone-dim">
              {mode === "tower" ? "Ucieczka z Wieży kończy wyprawę i liczy się jako porażka. Odblokowane postacie zostają." : "Pojedynek nie zostanie zapisany."}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button className="btn-ghost" onClick={() => setConfirmExit(false)}>Walczę dalej</button>
              <button className="btn-primary" onClick={() => (mode === "tower" ? abandonRun() : go("title"))}>Wyjdź</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function shakeScreen(el: HTMLElement | null, amp: number) {
  if (!el || typeof el.animate !== "function") return;
  const k = [[-1, 0.5], [1, -0.5], [-0.6, -0.3], [0.4, 0.3], [0, 0]];
  el.animate(
    [{ transform: "translate(0,0)" }, ...k.map(([x, y]) => ({ transform: `translate(${x * amp}px, ${y * amp}px)` }))],
    { duration: 320, easing: "linear" },
  );
}

function Hud({ f, hp, side }: { f: FighterState; hp: number; side: Side }) {
  const right = side === 1;
  return (
    <div className={clsx("flex flex-col gap-1.5 py-1", right && "items-end text-right")}>
      <div className={clsx("flex w-full items-baseline gap-2", right && "flex-row-reverse")}>
        <h2 className="truncate font-display text-xl font-black uppercase leading-none tracking-wide">{f.def.name}</h2>
        <span className="shrink-0 text-xs text-bone-mute">{f.def.grade}</span>
        <div className={clsx("flex flex-1 gap-1", right ? "justify-start" : "justify-end")}>
          {f.domainTurns > 0 && <Chip tone="domain" label={`Domena ${f.domainTurns}`} icon="domain" />}
          {f.stunned && <Chip tone="stun" label="Ogłuszony" icon="stun" />}
          {f.statuses.map((s) => <Chip key={s.kind} tone={s.kind} label={`${STATUS_NAME[s.kind]} ${s.turns}`} icon={s.kind} />)}
        </div>
      </div>
      <HpBar hp={hp} max={f.maxHp} align={right ? "right" : "left"} />
      <CeBar ce={f.ce} align={right ? "right" : "left"} />
    </div>
  );
}

function Chip({ label, icon, tone }: { label: string; icon: Parameters<typeof StatusIcon>[0]["status"]; tone: string }) {
  const color = tone === "bleed" ? "text-blood border-blood/40" : tone === "burn" ? "text-gold border-gold/40" : tone === "domain" ? "text-curse-glow border-curse/50" : tone === "stun" ? "text-energy border-energy/40" : "text-bone-dim border-bone/25";
  return (
    <span className={clsx("inline-flex items-center gap-1 rounded-[3px] border px-1.5 py-0.5 text-[11px] font-semibold", color)}>
      <StatusIcon status={icon} /> {label}
    </span>
  );
}

function IntentCard({ enemy, intent, revealed }: { enemy: FighterState; intent: MoveId | null; revealed: string | null }) {
  if (!intent) {
    return (
      <div className="flex min-h-[60px] items-center justify-end gap-2 rounded border border-bone/10 bg-ink-2/60 px-3 py-2 text-right" aria-live="polite">
        <span className="text-sm text-bone-dim">{revealed ? `Rywal: ${revealed}` : "Rywal planuje…"}</span>
      </div>
    );
  }
  return (
    <div className="flex min-h-[60px] items-center gap-3 rounded border border-curse/40 bg-curse-deep/25 px-3 py-2 animate-intent-pulse" aria-live="polite">
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-curse/20 text-curse-glow">
        <MoveIcon move={intent} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <span className="label text-curse-glow">Zamiar</span>
          <span className="truncate font-display text-lg font-bold uppercase leading-tight">{moveLabel(enemy, intent)}</span>
        </div>
        <p className="text-[13px] leading-snug text-bone-dim">{INTENT_HINT[intent]}</p>
      </div>
    </div>
  );
}

function Fighter({ f, side, hurt, lunge, popups }: { f: FighterState; side: Side; hurt: boolean; lunge: boolean; popups: Popup[] }) {
  const enemy = side === 1;
  const charge = f.ce / 100;
  return (
    <div
      className={clsx(
        "absolute h-[min(30vh,230px)] aspect-[3/5] transition-transform duration-200 ease-out",
        enemy ? "right-[6%] top-3" : "bottom-0 left-[6%]",
        lunge && (enemy ? "-translate-x-6 translate-y-4" : "translate-x-6 -translate-y-4"),
      )}
    >
      <div className={clsx("relative h-full w-full", f.domainTurns > 0 && "drop-shadow-[0_0_22px_rgba(157,125,255,.85)]", !enemy && "animate-float")}
        style={{ filter: `drop-shadow(0 14px 22px rgba(0,0,0,.6)) drop-shadow(0 0 ${8 + charge * 20}px ${f.def.kit.color}${charge > 0.9 ? "cc" : "66"})`, transform: `rotate(${enemy ? 4 : -4}deg)` }}>
        <Talisman fighter={f.def} charge={charge} className="h-full w-full" />
        {hurt && <div className="absolute inset-0 bg-blood/40 mix-blend-multiply" />}
        {f.hp <= 0 && <div className="absolute inset-0 grid place-items-center bg-ink/60"><span className="font-brush text-6xl text-blood">敗</span></div>}
      </div>
      {popups.map((p) => (
        <span
          key={p.id}
          className={clsx(
            "pointer-events-none absolute left-1/2 top-1/3 z-20 whitespace-nowrap font-display font-black uppercase animate-rise-fade [text-shadow:0_2px_0_#0c0a10,0_0_12px_rgba(0,0,0,.8)]",
            p.tone === "dmg" && "text-5xl text-bone",
            p.tone === "bf" && "text-6xl text-blood",
            p.tone === "heal" && "text-4xl text-[#7be0a5]",
            p.tone === "ce" && "text-2xl text-curse-glow",
            p.tone === "info" && "text-2xl text-energy",
          )}
        >
          {p.text}
        </span>
      ))}
    </div>
  );
}

function MoveButton({ f, move, legal, busy, wide, recommended, onClick }: { f: FighterState; move: MoveId; legal: boolean; busy: boolean; wide: boolean; recommended: boolean; onClick: () => void }) {
  const cost = moveCost(f, move);
  const used = (move === "domain" && f.domainUsed) || (move === "ultimate" && f.ultimateUsed);
  const reason = used ? "Wykorzystane" : cost > f.ce ? `Brak energii ${Math.floor(f.ce)}/${cost}` : null;
  const signature = move === "domain" || move === "ultimate";
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!legal || busy}
      className={clsx(
        "group relative flex min-h-[64px] flex-col items-start justify-between overflow-hidden rounded-[4px] border px-2.5 py-2 text-left transition",
        wide ? "col-span-3" : "col-span-2",
        signature && legal ? "border-curse bg-curse-deep/60 shadow-[0_0_24px_-4px_rgba(157,125,255,.7)]" : "border-bone/15 bg-ink-3 hover:border-bone/40",
        (!legal || busy) && "opacity-45",
        recommended && !busy && "!border-gold ring-2 ring-gold/70 shadow-[0_0_22px_-2px_rgba(232,195,106,.65)]",
        legal && !busy && "active:translate-y-px",
      )}
      aria-label={`${moveTitle(move)}: ${moveDetail(f, move)}${reason ? `. ${reason}` : ""}${recommended ? ". Polecane" : ""}`}
    >
      {recommended && !busy && (
        <span className="absolute bottom-1 right-1 rounded-[2px] bg-gold px-1 text-[10px] font-bold uppercase leading-[14px] text-ink">Polecane</span>
      )}
      <div className="flex w-full items-center gap-1.5">
        <MoveIcon move={move} className={clsx("h-5 w-5 shrink-0", signature ? "text-curse-glow" : "text-bone")} />
        <span className={clsx("font-display font-black uppercase leading-none", wide ? "text-lg" : "text-[17px] tracking-tight")}>{moveTitle(move)}</span>
        {cost > 0 && <span className="ml-auto pl-1 font-display text-[13px] font-bold text-curse-glow tabular">{cost}</span>}
      </div>
      <span className={clsx("mt-1 line-clamp-2 text-[11px] leading-tight text-bone-dim", recommended && !busy && "pr-14")}>{legal ? moveDetail(f, move) : reason ?? moveDetail(f, move)}</span>
    </button>
  );
}
