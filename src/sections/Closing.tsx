import { useEffect, useRef, useState, type FormEvent } from "react";
import garland from "../assets/garland.webp";
import night from "../assets/night.webp";
import bornfireVideo from "../assets/bornfire.webm";
import {
  BonfireFlames,
  css,
  Embers,
  Lantern,
  LoopVideo,
  MarigoldStrand,
  Reveal,
  SkyLantern,
  SparkBurst,
  Stars,
} from "../components/Decor";
import { Text3D } from "../components/Text3D";
import { LOHRI_CALENDAR_URL } from "./Details";
import type { Attend, Rsvp } from "../types";
import { playFestiveChime, playFireWhoosh, playSoftPop } from "../utils/sound";

// x%, y%, size (cqw) — drifting around the starry sky margins & lower hills
const LANTERNS: [number, number, number][] = [
  [16, 11, 7.5],
  [84, 11.5, 8],
  [7, 24, 8.8],
  [93, 25, 8.2],
  [5, 42, 6.8],
  [95, 44, 7.2],
  [12, 70, 7],
  [88, 71, 7.5],
];

const MAX_EXTRA = 10;
const OPTIONS: { value: Exclude<Attend, null>; label: string }[] = [
  { value: "Yes", label: "Yes, Joining ✨" },
  { value: "Maybe", label: "Maybe 🌙" },
  { value: "No", label: "Can't Make It" },
];

export function Closing({
  rsvp,
  onAttend,
  onSubmit,
  update,
}: {
  rsvp: Rsvp;
  onAttend: (a: Attend) => void;
  onSubmit: () => boolean;
  update: (patch: Partial<Rsvp>) => void;
}) {
  const [name, setName] = useState("");
  const [shake, setShake] = useState(false);
  const [editing, setEditing] = useState(!rsvp.sent);
  const [rsvpBurst, setRsvpBurst] = useState(0);
  const [fireTransition, setFireTransition] = useState(false);
  const [fireSurge, setFireSurge] = useState(false);
  const [fireBurst, setFireBurst] = useState(0);
  const fireTimer = useRef(0);
  const transitionTimer = useRef(0);
  const switchTimer = useRef(0);

  useEffect(() => {
    return () => {
      window.clearTimeout(fireTimer.current);
      window.clearTimeout(transitionTimer.current);
      window.clearTimeout(switchTimer.current);
    };
  }, []);

  const partySize = 1 + (rsvp.plusOne ? 1 : 0) + rsvp.extra;

  const stokeBonfire = () => {
    playFireWhoosh();
    setFireBurst((b) => b + 1);
    setFireSurge(true);
    window.clearTimeout(fireTimer.current);
    fireTimer.current = window.setTimeout(() => setFireSurge(false), 950);
  };

  const addName = (e: FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    if (!n) return;
    playSoftPop();
    update({ names: [...rsvp.names, n].slice(-8) });
    setName("");
  };

  const submit = () => {
    if (!onSubmit()) {
      setShake(true);
      window.setTimeout(() => setShake(false), 480);
      return;
    }
    playFireWhoosh();
    playFestiveChime();
    setRsvpBurst((b) => b + 1);
    stokeBonfire();
    setFireTransition(false);
    window.clearTimeout(switchTimer.current);
    window.clearTimeout(transitionTimer.current);
    requestAnimationFrame(() => {
      setFireTransition(true);
      switchTimer.current = window.setTimeout(() => setEditing(false), 380);
      transitionTimer.current = window.setTimeout(() => setFireTransition(false), 1350);
    });
  };

  return (
    <section data-sec className="sec sec-closing" aria-label="RSVP and closing blessings">
      <Stars count={32} seed={77} style={{ top: 0, height: "68%" }} />

      {/* Festive swaying top garlands, side marigold strands & brass lanterns */}
      <img
        src={garland}
        alt=""
        className="abs plx"
        style={css({ left: "-35%", top: "-2.2cqw", width: "170%", filter: "brightness(.72) saturate(.9)", "--d": 4 })}
        draggable={false}
      />
      <MarigoldStrand count={5} size={2.4} delay={-0.7} style={css({ left: "1.1cqw", top: "12%" })} />
      <MarigoldStrand count={5} size={2.4} delay={-2.2} style={css({ right: "1.1cqw", top: "12%" })} />
      <Lantern x={10} len={17} w={7.4} d={10} delay={-0.8} dur={4.6} />
      <Lantern x={90} len={17} w={7.4} d={10} delay={-2.3} dur={5} />
      <div className="abs plx" style={css({ left: "-12%", top: "-1.4cqw", width: "124%", "--d": 10 })}>
        <img src={garland} alt="" className="garland-sway" style={{ display: "block", width: "100%" }} draggable={false} />
      </div>

      {LANTERNS.map(([x, y, s], i) => (
        <SkyLantern key={i} x={x} y={y} size={s} seed={i + 1} />
      ))}

      {/* Evening hill silhouette & live crackling bonfire */}
      <img
        src={night}
        alt="Lohri bonfire glowing beneath starlit hills"
        className="abs plx fade-top closing-night"
        style={css({ left: "-3%", width: "106%", top: "52%", "--d": -5, "--s": -2, "--fade": "34%" })}
        draggable={false}
      />
      <div
        className="abs"
        style={{
          left: 0,
          right: 0,
          bottom: 0,
          height: "24%",
          background: "linear-gradient(transparent, rgba(14, 8, 34, 0.9) 46%, #100824 84%)",
          pointerEvents: "none",
        }}
      />
      <div
        className={`fire-glow closing-glow ${fireSurge ? "fire-glow-surge" : ""}`}
        style={{ left: "24%", top: "71%", width: "52%", height: "19%" }}
      />
      <div className="abs plx closing-bonfire-wrap" style={css({ left: "38%", top: "68%", width: "24%", "--d": 7 })}>
        <button
          type="button"
          className={`bonfire-tap-btn ${fireSurge ? "bonfire-img-surge" : ""}`}
          onClick={stokeBonfire}
          aria-label="Stoke the Lohri bonfire"
          title="Tap fire to stoke the flames"
        >
          <LoopVideo src={bornfireVideo} className="closing-bonfire-video" label="Glowing Lohri bonfire beneath starry hills" />
          <SparkBurst trigger={fireBurst} />
        </button>
      </div>
      <Embers count={10} seed={31} style={{ left: "36%", width: "28%", top: "67%", height: "18%" }} />

      <div className="abs plx closing-spark" style={css({ left: "60%", top: "82%", width: "8cqw", "--d": 12 })} aria-hidden>
        <div className="spark spark-soft" />
      </div>

      {/* Royal Mandala Aura + HAPPY LOHRI Hero */}
      <div className="abs plx closing-happy" style={css({ left: 0, top: "11.8%", width: "100%", "--d": 12, "--s": 3 })}>
        <svg className="rsvp-mandala-halo" viewBox="0 0 120 120" aria-hidden>
          <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(255,215,120,0.2)" strokeWidth="0.8" strokeDasharray="3 3" />
          <circle cx="60" cy="60" r="44" fill="none" stroke="rgba(255,195,85,0.28)" strokeWidth="1" strokeDasharray="6 4" />
          <polygon
            points="60,8 65,48 112,60 65,72 60,112 55,72 8,60 55,48"
            fill="rgba(255,205,95,0.08)"
          />
        </svg>
        <Reveal fx="pop">
          <div className="happy">
            <h2 className="happy-float" style={{ margin: 0 }}>
              <Text3D
                id="happy"
                h={58}
                depth={2.1}
                lines={[
                  { text: "HAPPY", size: 30, y: 24 },
                  { text: "LOHRI", size: 30, y: 53 },
                ]}
              />
            </h2>
          </div>
          <p className="closing-hero-sub">✦ CELEBRATE VIRH’S 1ST LOHRI WITH US ✦</p>
        </Reveal>
      </div>

      {/* Ornate Royal Jharokha Palace RSVP Pavilion */}
      <div className="abs z closing-rsvp-wrap" style={css({ left: "6%", top: "32%", width: "88%", "--z": 6 })}>
        <Reveal fx="flip" delay={100}>
          <div className="rsvp-pavilion-shell">
            {/* Mughal cusped arch pediment & kalash spire */}
            <svg className="pavilion-crown-svg" viewBox="0 0 320 26" aria-hidden>
              <defs>
                <linearGradient id="crownGold" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#9c5a10" />
                  <stop offset="28%" stopColor="#ffd86e" />
                  <stop offset="50%" stopColor="#fff3be" />
                  <stop offset="72%" stopColor="#ffd86e" />
                  <stop offset="100%" stopColor="#9c5a10" />
                </linearGradient>
              </defs>
              <path
                d="M18,25 Q54,25 78,16 Q104,22 126,11 Q146,16 160,3 Q174,16 194,11 Q216,22 242,16 Q266,25 302,25 Z"
                fill="rgba(54, 15, 76, 0.96)"
                stroke="url(#crownGold)"
                strokeWidth="2.2"
              />
              <circle cx="160" cy="4.5" r="3" fill="#fff3be" stroke="#b87412" strokeWidth="1" />
              <circle cx="126" cy="12" r="2" fill="#ffe28a" />
              <circle cx="194" cy="12" r="2" fill="#ffe28a" />
            </svg>

            <div className={`rsvp-panel rsvp-pavilion ${fireTransition ? "fire-morph" : ""} ${!editing && rsvp.sent ? "is-sent" : ""}`}>
              <span className="pavilion-pillar pavilion-pillar-l" aria-hidden />
              <span className="pavilion-pillar pavilion-pillar-r" aria-hidden />

              <div className="rsvp-panel-head">
                <span className="rsvp-kicker">{!editing && rsvp.sent ? "🔥 RSVP SEALED" : "✦ KINDLY REPLY ✦"}</span>
                {rsvp.sent && !editing ? (
                  <span className="rsvp-status-badge confirmed">SENT ✓</span>
                ) : (
                  <a
                    href={LOHRI_CALENDAR_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rsvp-status-badge rsvp-cal-pill"
                    title="Save 13 Jan 6:30 PM to Google Calendar"
                  >
                    13 Jan · 6:30 PM ↗
                  </a>
                )}
              </div>

              {!editing && rsvp.sent ? (
                <div className="rsvp-sent-view">
                  <div className="rsvp-sent-badge-ring" aria-hidden>
                    <span className="rsvp-sent-check">✓</span>
                  </div>
                  <h3 className="rsvp-sent-title">SENT</h3>
                  <p className="rsvp-sent-summary">
                    {rsvp.attend === "No"
                      ? "We'll miss you around the bonfire!"
                      : `${rsvp.attend} · Party of ${partySize}`}
                  </p>
                  {rsvp.names.length > 0 && (
                    <div className="chips rsvp-chips rsvp-sent-chips">
                      {rsvp.names.map((n, i) => (
                        <span key={`${n}-${i}`} className="chip">
                          {n}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="rsvp-sent-actions">
                    <button
                      type="button"
                      className="rsvp-edit-btn"
                      onClick={() => {
                        playSoftPop();
                        setEditing(true);
                      }}
                    >
                      Edit Response
                    </button>
                    <a
                      href={LOHRI_CALENDAR_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rsvp-edit-btn rsvp-cal-btn"
                    >
                      Add to Calendar ↗
                    </a>
                  </div>
                </div>
              ) : (
                <>
                  <div className={`rsvp-seg-row ${shake ? "shake" : ""}`} role="group" aria-label="Will you attend?">
                    {OPTIONS.map((o) => {
                      const active = rsvp.attend === o.value;
                      return (
                        <button
                          key={o.value}
                          type="button"
                          className={`rsvp-opt-btn ${active ? "on" : ""}`}
                          aria-pressed={active}
                          onClick={() => {
                            playSoftPop();
                            onAttend(active ? null : o.value);
                          }}
                        >
                          {o.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="guest-row rsvp-guest-row">
                    <button
                      type="button"
                      className="pill pill-toggle"
                      aria-pressed={rsvp.plusOne}
                      aria-label="Bring a plus one"
                      onClick={() => {
                        playSoftPop();
                        update({ plusOne: !rsvp.plusOne });
                      }}
                    >
                      <span>+1 Partner</span>
                      <span className="knob" aria-hidden>
                        <svg viewBox="0 0 24 24" style={{ width: "4.2cqw", height: "4.2cqw" }}>
                          <path
                            d="M12 21s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 8a4.3 4.3 0 0 1 7.5 2.8C19.5 16.4 12 21 12 21z"
                            fill={rsvp.plusOne ? "#fff" : "none"}
                            stroke="#fff"
                            strokeWidth="2"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </span>
                    </button>

                    <div className="pill rsvp-stepper" role="group" aria-label="Additional guests">
                      <button
                        type="button"
                        className="step"
                        aria-label="Remove a guest"
                        disabled={rsvp.extra <= 0}
                        onClick={() => {
                          playSoftPop();
                          update({ extra: Math.max(0, rsvp.extra - 1) });
                        }}
                      >
                        −
                      </button>
                      <span className="stepper-val" aria-live="polite">
                        +{rsvp.extra} {rsvp.extra === 1 ? "Guest" : "Guests"}
                      </span>
                      <button
                        type="button"
                        className="step"
                        aria-label="Add a guest"
                        disabled={rsvp.extra >= MAX_EXTRA}
                        onClick={() => {
                          playSoftPop();
                          update({ extra: Math.min(MAX_EXTRA, rsvp.extra + 1) });
                        }}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <form className="guest-input rsvp-name-form" onSubmit={addName}>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter Guest Name"
                      aria-label="Guest name"
                      maxLength={40}
                      autoComplete="off"
                      enterKeyHint="done"
                    />
                    {name.trim() && (
                      <button type="submit" className="guest-add" aria-label="Add guest name">
                        +
                      </button>
                    )}
                  </form>

                  {rsvp.names.length > 0 && (
                    <div className="chips rsvp-chips">
                      {rsvp.names.map((n, i) => (
                        <span key={`${n}-${i}`} className="chip">
                          {n}
                          <button
                            type="button"
                            aria-label={`Remove ${n}`}
                            onClick={() => {
                              playSoftPop();
                              update({ names: rsvp.names.filter((_, j) => j !== i) });
                            }}
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  <button type="button" className={`confirm-rsvp-btn ${rsvp.sent ? "confirmed" : ""}`} onClick={submit}>
                    <span>{rsvp.sent ? "SENT · RESEND RSVP 🔥" : "IGNITE & SEND RSVP 🔥"}</span>
                    <SparkBurst trigger={rsvpBurst} />
                  </button>
                </>
              )}

              {/* Blazing Lohri fire sweep transition inside the RSVP pavilion */}
              {fireTransition && (
                <div key={rsvpBurst} className="rsvp-fire-curtain" aria-hidden>
                  <div className="rsvp-fire-wash" />
                  <BonfireFlames roaring className="rsvp-fire-blaze rsvp-fire-blaze-l bonfire-surge" />
                  <BonfireFlames roaring className="rsvp-fire-blaze rsvp-fire-blaze-c bonfire-surge" />
                  <BonfireFlames roaring className="rsvp-fire-blaze rsvp-fire-blaze-r bonfire-surge" />
                  <Embers count={24} seed={rsvpBurst + 41} style={{ left: "6%", width: "88%", bottom: "0%", height: "95%" }} />
                </div>
              )}
            </div>
          </div>
        </Reveal>
      </div>

      <p className="abs closing-copy" style={{ top: "89%" }}>
        May the warmth of the fire fill
        <br />
        your home with abundance.
      </p>
      <p className="abs credit" style={{ top: "95.5%" }}>
        Designed by{" "}
        <a href="https://patrikastudio.com" target="_blank" rel="noopener noreferrer" className="credit-link">
          Patrika Studio
        </a>
      </p>
    </section>
  );
}
