import { useEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import { ArrowLeft, CircleHelp, Layers, Shield, Swords, Volume2, VolumeX, Zap } from "lucide-react";
import { getCard, usesBlackFlash } from "../../game/cards";
import { canPlay, cardCost, CE_MAX, enemyIsSureHit, incomingPerHit } from "../../game/combat";
import { FLOORS, isBossFloor, isEliteFloor } from "../../game/tower";
import type { CardInst, Combat, CombatEvent, Intent, Side } from "../../game/types";
import { useGame } from "../../store/game";
import { play } from "../../fx/audio";
import { buzz } from "../../fx/haptics";
import { sleep, useReducedMotion } from "../../fx/motion";
import { HpBar } from "../../ui/Bars";
import Card from "../../ui/Card";
import Talisman from "../../ui/Talisman";
import BlackFlashTiming from "./BlackFlashTiming";
import HowTo from "./HowTo";
import Overlay, { type OverlayState } from "./Overlays";
import { useHowTo } from "./useHowTo";

interface Popup { id: number; side: Side; text: string; tone: "dmg" | "bf" | "heal" | "block" | "info" }

const STATUS_LABEL: Record<string, string> = {
  vulnerable: "Odsłonięcie", weak: "Osłabienie", bleed: "Krwawienie", burn: "Podpalenie", nails: "Gwoździe", strength: "Siła",
  stun: "Ogłuszenie", infinity: "Nieskończoność",
};

export default function BattleScreen() {
  const combat = useGame((s) => s.combat)!;
  const pending = useGame((s) => s.pending);
  const mode = useGame((s) => s.mode);
  const run = useGame((s) => s.run);
  const sound = useGame((s) => s.save.settings.sound);
  const act = useGame((s) => s.act);
  const finishPlayback = useGame((s) => s.finishPlayback);
  const toggleSetting = useGame((s) => s.toggleSetting);
  const abandonRun = useGame((s) => s.abandonRun);
  const go = useGame((s) => s.go);
  const reduced = useReducedMotion();
  const howTo = useHowTo();

  // What the screen shows: during an end-turn playback keep the old intent and hide the new hand.
  const endingTurn = pending?.action[0] === "e";
  const view: Combat = pending ? pending.next : combat;
  const intentSource: Combat = pending && endingTurn ? pending.prev : view;
  const hand: CardInst[] = pending && endingTurn ? [] : view.player.hand;

  const [hp, setHp] = useState<[number, number]>([combat.player.hp, combat.enemy.hp]);
  const [popups, setPopups] = useState<Popup[]>([]);
  const [caption, setCaption] = useState("");
  const [flashCard, setFlashCard] = useState<string | null>(null);
  const [overlay, setOverlay] = useState<OverlayState | null>(null);
  const [hurt, setHurt] = useState<Side | null>(null);
  const [timingFor, setTimingFor] = useState<number | null>(null);
  const [confirmExit, setConfirmExit] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const popId = useRef(0);
  const fast = useRef(false);

  useEffect(() => {
    if (!pending) setHp([combat.player.hp, combat.enemy.hp]);
  }, [combat, pending]);

  const pop = (side: Side, text: string, tone: Popup["tone"]) => {
    const id = ++popId.current;
    setPopups((p) => [...p, { id, side, text, tone }]);
    setTimeout(() => setPopups((p) => p.filter((x) => x.id !== id)), 1000);
  };

  useEffect(() => {
    if (!pending) return;
    let cancelled = false;
    fast.current = false;
    const wait = (ms: number) => sleep(ms * (fast.current ? 0.12 : reduced ? 0.5 : 1));
    (async () => {
      const cur: [number, number] = [pending.prev.player.hp, pending.prev.enemy.hp];
      for (const e of pending.events) {
        if (cancelled) return;
        await playEvent(e, cur, wait);
      }
      if (cancelled) return;
      setCaption("");
      setFlashCard(null);
      finishPlayback();
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pending]);

  async function playEvent(e: CombatEvent, cur: [number, number], wait: (ms: number) => Promise<void>) {
    const next = pending!.next;
    switch (e.kind) {
      case "card":
        setFlashCard(e.id);
        play("tap");
        if (e.blackFlash) {
          setOverlay({ kind: "blackFlash" });
          play("blackFlash");
          buzz([40, 30, 80]);
          await wait(620);
          setOverlay(null);
        } else {
          await wait(200);
        }
        break;
      case "damage": {
        cur[e.target] = Math.max(0, cur[e.target] - e.amount);
        setHp([cur[0], cur[1]]);
        setHurt(e.target);
        setTimeout(() => setHurt(null), 220);
        if (e.amount > 0) pop(e.target, `−${e.amount}`, e.blackFlash ? "bf" : "dmg");
        else if (e.blocked > 0) pop(e.target, "Zablokowane", "block");
        if (!reduced && e.amount > 0) shakeScreen(rootRef.current, Math.min(12, 2 + e.amount / 4));
        play(e.amount >= 20 ? "heavy" : e.amount > 0 ? "hit" : "guard");
        if (e.target === 0 && e.amount > 0) buzz(e.amount >= 15 ? 45 : 20);
        if (!reduced) await sleep(70); // hit-stop
        await wait(e.target === 0 ? 420 : 300);
        break;
      }
      case "block": pop(e.side, `+${e.amount} bloku`, "block"); play("guard"); await wait(220); break;
      case "status":
        pop(e.target, e.key === "infinity" || e.key === "stun" ? STATUS_LABEL[e.key] : `${STATUS_LABEL[e.key]} ${e.n > 0 ? "+" : ""}${e.n}`, "info");
        await wait(240);
        break;
      case "energy": if (e.amount >= 15) { pop(0, `+${e.amount} energii`, "info"); play("focus"); await wait(160); } break;
      case "draw": break;
      case "addCard": pop(0, `Nowa karta: ${e.name}`, "info"); play("boon"); await wait(500); break;
      case "summon": pop(0, `Przywołanie: ${e.name}`, "info"); await wait(300); break;
      case "enemyAct": setFlashCard(null); setCaption(`Rywal: ${e.label}`); await wait(380); break;
      case "nullified": pop(0, "Nieskończoność!", "info"); play("guard"); await wait(450); break;
      case "heal": cur[e.side] += e.amount; setHp([cur[0], cur[1]]); pop(e.side, `+${e.amount}`, "heal"); await wait(300); break;
      case "domainOpen": {
        const f = e.side === 0 ? next.player.def : next.enemy.def;
        setOverlay({ kind: "domain", fighter: f, name: e.name, fromBottom: e.side === 0 });
        play("domain");
        buzz([60, 40, 60, 40, 120]);
        await wait(1700);
        setOverlay(null);
        break;
      }
      case "domainClash": {
        const w = e.winner === 0 ? next.player.def : next.enemy.def;
        const l = e.winner === 0 ? next.enemy.def : next.player.def;
        setOverlay({ kind: "clash", winner: w, loser: l });
        play("domain");
        await wait(1500);
        setOverlay(null);
        break;
      }
      case "domainEnd": pop(e.side, "Domena gaśnie", "info"); await wait(250); break;
      case "turn": setCaption(`Tura ${e.turn}`); await wait(300); setCaption(""); break;
      case "ko": play("ko"); buzz([100, 60, 200]); await wait(900); break;
    }
  }

  const p = view.player;
  const en = view.enemy;
  const busy = !!pending || timingFor !== null;
  const intent = intentSource.enemy.intent;
  const perHit = incomingPerHit(intentSource);
  const sure = enemyIsSureHit(intentSource);
  const incoming = perHit * intent.hits;
  const lose = Math.max(0, incoming - (sure || p.infinity ? 0 : p.block)) * (p.infinity ? 0 : 1);
  const nothingPlayable = useMemo(() => !pending && combat.player.hand.every((h) => !canPlay(combat, h)), [combat, pending]);

  const playCardUid = (inst: CardInst) => {
    if (busy || !canPlay(combat, inst)) return;
    if (usesBlackFlash(combat.player.def, inst.id)) { setTimingFor(inst.uid); return; }
    act(["p", inst.uid, false]);
  };

  return (
    <div
      ref={rootRef}
      className="mx-auto flex h-[100dvh] max-w-[560px] flex-col px-3 pt-1"
      style={{ paddingBottom: "calc(8px + var(--safe-b))" }}
      onPointerDown={() => { if (pending) fast.current = true; }}
    >
      <header className="flex items-center justify-between gap-2">
        <button className="grid h-11 w-11 place-items-center rounded text-bone-dim hover:text-bone" onClick={() => setConfirmExit(true)} disabled={!!pending} aria-label="Wyjdź z walki">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="text-center">
          <div className="label">
            {mode === "tower" && run ? `Piętro ${run.floor}/${FLOORS}${isBossFloor(run.floor) ? " · Boss" : isEliteFloor(run.floor) ? " · Elita" : ""}` : "Szybki pojedynek"}
          </div>
          <div className="font-display text-lg font-bold leading-none tabular">Tura {intentSource.turn}</div>
        </div>
        <div className="flex">
          <button className="grid h-11 w-11 place-items-center rounded text-bone-dim hover:text-bone" onClick={howTo.show} aria-label="Jak grać"><CircleHelp className="h-5 w-5" /></button>
          <button className="grid h-11 w-11 place-items-center rounded text-bone-dim hover:text-bone" onClick={() => toggleSetting("sound")} aria-label={sound ? "Wycisz" : "Włącz dźwięk"}>
            {sound ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* enemy */}
      <section className="relative flex min-h-0 flex-1 flex-col items-center justify-center" aria-label="Rywal">
        <div className="relative h-full max-h-[260px] min-h-[120px] aspect-[3/5]">
          <div className={clsx("relative h-full w-full transition-transform duration-150", hurt === 1 && "scale-[.97]", en.domainTurns > 0 && "drop-shadow-[0_0_24px_rgba(157,125,255,.9)]")}>
            <Talisman fighter={en.def} charge={0.6} className="h-full w-full drop-shadow-[0_16px_24px_rgba(0,0,0,.7)]" />
            {hurt === 1 && <div className="absolute inset-0 bg-blood/35 mix-blend-multiply" />}
          </div>
          <Popups list={popups.filter((x) => x.side === 1)} />
          <IntentBubble intent={intent} perHit={perHit} sure={sure} hidden={!!pending && !endingTurn ? false : false} />
        </div>
        <div className="mt-1.5 w-full max-w-[300px]">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="truncate font-display text-xl font-black uppercase leading-none">{en.def.name}</h2>
            {en.block > 0 && <BlockBadge n={en.block} />}
          </div>
          <HpBar hp={hp[1]} max={en.maxHp} />
          <Chips c={view} side={1} />
        </div>
        {(caption || flashCard) && (
          <div className="pointer-events-none absolute inset-x-0 top-1/2 z-10 flex -translate-y-1/2 justify-center" aria-live="polite">
            {flashCard && !caption ? (
              <div className="w-[110px] animate-slide-up"><Card id={flashCard} /></div>
            ) : (
              <p className="rounded bg-ink/85 px-3 py-1.5 font-display text-xl font-bold uppercase">{caption}</p>
            )}
          </div>
        )}
      </section>

      {/* player */}
      <section className="relative mt-1 rounded-md border border-bone/10 bg-ink-2/80 px-3 py-2" aria-label="Ty">
        <Popups list={popups.filter((x) => x.side === 0)} />
        <div className="flex items-center gap-3">
          <Talisman fighter={p.def} charge={p.ce / 100} className={clsx("h-[64px] w-[38px] shrink-0", hurt === 0 && "opacity-60")} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate font-display text-base font-black uppercase leading-none">{p.def.name}</span>
              <div className="flex items-center gap-1.5">
                {p.block > 0 && <BlockBadge n={p.block} />}
                <ApPips ap={p.ap} max={Math.max(p.apMax, p.ap)} />
              </div>
            </div>
            <HpBar hp={hp[0]} max={p.maxHp} />
          </div>
        </div>
        <div className="mt-1.5 flex items-center gap-2">
          <Zap className="h-3.5 w-3.5 shrink-0 text-curse-glow" aria-hidden="true" />
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-ink-4" role="meter" aria-label="Przeklęta energia" aria-valuemin={0} aria-valuemax={CE_MAX} aria-valuenow={p.ce}>
            <div className={clsx("h-full transition-[width] duration-300", p.ce >= CE_MAX ? "bg-curse-glow" : "bg-curse")} style={{ width: `${p.ce}%` }} />
          </div>
          <span className="w-[86px] text-right text-[11px] text-bone-dim tabular">
            {p.specialGranted ? (p.def.kit.domain ? "Domena użyta" : "Ultimate użyty") : `energia ${p.ce}/100`}
          </span>
        </div>
        <Chips c={view} side={0} />
        {!pending && (
          <p className={clsx("mt-1 text-[12px] leading-tight", lose > 0 ? "text-blood" : "text-bone-dim")} aria-live="polite">
            {intent.kind === "stunned" ? "Rywal ogłuszony: darmowa tura."
              : incoming === 0 ? "Rywal nie atakuje w tej turze."
              : p.infinity ? "Nieskończoność zatrzyma następny atak."
              : sure ? `Nadchodzi ${incoming} obrażeń. Blok tego nie zatrzyma!`
              : lose > 0 ? `Nadchodzi ${incoming} obrażeń. Stracisz ${lose} HP.`
              : `Nadchodzi ${incoming} obrażeń. W pełni zablokowane.`}
          </p>
        )}
      </section>

      {/* hand */}
      <section className="mt-2" aria-label="Twoja ręka">
        <ul className="flex min-h-[120px] items-end justify-center">
          {hand.map((h, i) => {
            const ok = !busy && canPlay(combat, h) && combat.player.hand.some((x) => x.uid === h.uid);
            const overlap = hand.length > 4;
            return (
              <li key={h.uid} className={clsx("w-[24%] max-w-[112px] shrink-0 transition-transform", overlap && i > 0 && "-ml-[6%]")} style={{ zIndex: i }}>
                <button
                  type="button"
                  className={clsx("block w-full rounded-[6px] transition duration-150", ok && "hover:-translate-y-2 active:-translate-y-1")}
                  onClick={() => playCardUid(h)}
                  disabled={!ok}
                  aria-label={`${getCard(h.id).name}, koszt ${cardCost(combat, h)}: ${getCard(h.id).text}`}
                >
                  <Card id={h.id} cost={cardCost(view, h)} playable={!pending && canPlay(combat, h)} />
                </button>
              </li>
            );
          })}
          {hand.length === 0 && <li className="self-center text-sm text-bone-mute">{pending ? "Rywal działa…" : "Brak kart w ręce."}</li>}
        </ul>
      </section>

      <div className="mt-2 flex items-center gap-2">
        <span className="flex w-16 items-center gap-1 text-xs text-bone-dim tabular" title="Talia"><Layers className="h-4 w-4" />{p.draw.length}</span>
        <button
          className={clsx("btn-primary flex-1", nothingPlayable && !busy && "animate-intent-pulse")}
          disabled={busy || combat.winner !== null}
          onClick={() => { play("tap"); act(["e"]); }}
        >
          Zakończ turę
        </button>
        <span className="w-16 text-right text-xs text-bone-dim tabular" title="Odrzucone">odrzuc. {p.discard.length}</span>
      </div>

      {timingFor !== null && (
        <BlackFlashTiming
          extraWindow={0}
          onDone={(hit) => { const uid = timingFor; setTimingFor(null); act(["p", uid, hit]); }}
        />
      )}
      {overlay && <Overlay o={overlay} />}
      {howTo.open && <HowTo fighter={p.def} onClose={howTo.close} />}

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
    { duration: 280, easing: "linear" },
  );
}

function IntentBubble({ intent, perHit, sure }: { intent: Intent; perHit: number; sure: boolean; hidden?: boolean }) {
  const dmg = intent.hits > 1 ? `${perHit}×${intent.hits}` : String(perHit);
  const tone =
    intent.kind === "defend" ? "border-energy/60 bg-energy-deep/80" :
    intent.kind === "stunned" ? "border-bone/30 bg-ink-3/90" :
    intent.kind === "domain" ? "border-curse-glow bg-curse-deep/90" :
    "border-blood/70 bg-blood-deep/90";
  const extra = [
    intent.apply.map((a) => STATUS_LABEL[a.key]).join(", "),
    intent.stunPlayer && "−1 PA",
    intent.strength > 0 && `+${intent.strength} siły`,
    sure && intent.damage > 0 && "przez blok",
  ].filter(Boolean).join(" · ");
  return (
    <div className={clsx("absolute left-[76%] top-3 z-10 w-[118px] rounded-md border px-2.5 py-1.5 shadow-lg animate-intent-pulse", tone)} aria-live="polite">
      <div className="label text-[10px] text-bone/80">Zamiar</div>
      <div className="flex items-center gap-1.5">
        {intent.kind === "defend" ? <Shield className="h-5 w-5" /> : intent.kind === "stunned" ? <Zap className="h-5 w-5" /> : <Swords className="h-5 w-5" />}
        <span className="font-display text-2xl font-black leading-none tabular">
          {intent.kind === "defend" ? intent.block : intent.kind === "stunned" ? "—" : dmg}
        </span>
      </div>
      <div className="truncate text-[11px] font-semibold leading-tight">{intent.kind === "attack" ? "Atak" : intent.label}</div>
      {extra && <div className="text-[10px] leading-tight text-bone/80">{extra}</div>}
    </div>
  );
}

function BlockBadge({ n }: { n: number }) {
  return (
    <span className="inline-flex items-center gap-0.5 rounded-[3px] bg-energy-deep px-1.5 py-0.5 font-display text-sm font-black text-bone" aria-label={`Blok ${n}`}>
      <Shield className="h-3.5 w-3.5" /> {n}
    </span>
  );
}

function ApPips({ ap, max }: { ap: number; max: number }) {
  return (
    <span className="flex items-center gap-1" aria-label={`Punkty akcji ${ap} z ${max}`}>
      {Array.from({ length: max }, (_, i) => (
        <span key={i} className={clsx("h-3.5 w-3.5 rounded-full border-2", i < ap ? "border-gold bg-gold shadow-[0_0_8px_rgba(232,195,106,.7)]" : "border-bone/25")} />
      ))}
    </span>
  );
}

function Chips({ c, side }: { c: Combat; side: Side }) {
  const u = side === 0 ? c.player : c.enemy;
  const items: { k: string; text: string; tone: string }[] = [];
  const st = u.st;
  if (st.strength) items.push({ k: "s", text: `Siła ${st.strength}`, tone: "text-gold border-gold/40" });
  if (st.vulnerable) items.push({ k: "v", text: `Odsłonięcie ${st.vulnerable}`, tone: "text-blood border-blood/40" });
  if (st.weak) items.push({ k: "w", text: `Osłabienie ${st.weak}`, tone: "text-bone-dim border-bone/30" });
  if (st.bleed) items.push({ k: "b", text: `Krwawienie ${st.bleed}`, tone: "text-blood border-blood/40" });
  if (st.burn) items.push({ k: "f", text: `Podpalenie ${st.burn}`, tone: "text-gold border-gold/40" });
  if (st.nails) items.push({ k: "n", text: `Gwoździe ${st.nails}`, tone: "text-[#f08aa8] border-[#f08aa8]/50" });
  if (side === 0) {
    const p = c.player;
    if (p.domainTurns) items.push({ k: "d", text: `Domena ${p.domainTurns}`, tone: "text-curse-glow border-curse/60" });
    if (p.bfStreak) items.push({ k: "bf", text: `Black Flash ×${p.bfStreak}`, tone: "text-blood border-blood/50" });
    if (p.infinity) items.push({ k: "i", text: "Nieskończoność", tone: "text-energy border-energy/50" });
    if (p.stunned) items.push({ k: "st", text: "−1 PA w następnej turze", tone: "text-energy border-energy/40" });
    if (p.marks.blue) items.push({ k: "mb", text: "Błękit", tone: "text-energy border-energy/50" });
    if (p.marks.red) items.push({ k: "mr", text: "Czerwień", tone: "text-blood border-blood/50" });
    p.summons.forEach((s, i) => items.push({ k: `sm${i}`, text: `${s.name} ${s.dmg}/turę (${s.turns})`, tone: "text-curse-glow border-curse/40" }));
  } else if (c.enemy.domainTurns) {
    items.push({ k: "d", text: `Domena ${c.enemy.domainTurns}`, tone: "text-curse-glow border-curse/60" });
  }
  if (items.length === 0) return null;
  return (
    <ul className="mt-1 flex flex-wrap gap-1">
      {items.map((x) => <li key={x.k} className={clsx("rounded-[3px] border px-1.5 py-[1px] text-[11px] font-semibold", x.tone)}>{x.text}</li>)}
    </ul>
  );
}

function Popups({ list }: { list: Popup[] }) {
  return (
    <>
      {list.map((p, i) => (
        <span
          key={p.id}
          className={clsx(
            "pointer-events-none absolute left-1/2 z-20 whitespace-nowrap font-display font-black uppercase animate-rise-fade [text-shadow:0_2px_0_#0c0a10,0_0_12px_rgba(0,0,0,.8)]",
            p.tone === "dmg" && "text-5xl text-bone",
            p.tone === "bf" && "text-6xl text-blood",
            p.tone === "heal" && "text-4xl text-[#7be0a5]",
            p.tone === "block" && "text-2xl text-energy",
            p.tone === "info" && "text-xl text-curse-glow",
          )}
          style={{ top: `${30 + (i % 3) * 12}%` }}
        >
          {p.text}
        </span>
      ))}
    </>
  );
}
