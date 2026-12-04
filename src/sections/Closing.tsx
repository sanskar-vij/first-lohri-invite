import { useEffect, useRef, useState, type FormEvent } from "react";
import garland from "../assets/garland.webp";
import night from "../assets/night.webp";
import { BonfireFlames, css, Embers, Lantern, Reveal, SkyLantern, SparkBurst, Stars } from "../components/Decor";
import { Text3D } from "../components/Text3D";
import type { Attend, Rsvp } from "../types";
import { playFestiveChime, playFireWhoosh, playSoftPop } from "../utils/sound";

// x%, y%, size (cqw) — drifting around the starry sky margins & lower hills
const LANTERNS: [number, number, number][] = [
  [18, 9.5, 8],
  [82, 10.5, 8.5],
  [8, 22, 9.5],
  [92, 23, 8.5],
  [5, 38, 7],
  [95, 40, 7.5],
  [12, 68, 7.5],
  [88, 69, 8],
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

      {/* Festive swaying top garlands & glowing brass lanterns */}
      <img
        src={garland}
        alt=""
        className="abs plx"
        style={css({ left: "-35%", top: "-2cqw", width: "170%", filter: "brightness(.72) saturate(.9)", "--d": 4 })}
        draggable={false}
      />
      <Lantern x={10} len={19} w={7.6} d={10} delay={-0.8} dur={4.6} />
      <Lantern x={90} len={19} w={7.6} d={10} delay={-2.3} dur={5} />
      <div className="abs plx" style={css({ left: "-12%", top: "-1cqw", width: "124%", "--d": 10 })}>
        <img src={garland} alt="" className="garland-sway" style={{ display: "block", width: "100%" }} draggable={false} />
      </div>

      {LANTERNS.map(([x, y, s], i) => (
        <SkyLantern key={i} x={x} y={y} size={s} seed={i + 1} />
      ))}

      {/* Evening hill silhouette & interactive roaring bonfire */}
      <img
        src={night}
        alt="Lohri bonfire glowing beneath starlit hills"
        className="abs plx fade-top closing-night"
        style={css({ left: "-3%", width: "106%", top: "48%", "--d": -5, "--s": -2, "--fade": "32%" })}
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
        style={{ left: "18%", top: "68%", width: "64%", height: "21%" }}
      />
      <BonfireFlames
        roaring
        className={fireSurge ? "bonfire-surge" : ""}
        style={{ left: "34%", top: "69%", width: "32%", height: "18%" }}
      />
      <Embers count={10} seed={31} style={{ left: "34%", width: "32%", top: "65%", height: "18%" }} />

      {/* clickable fire hit zone */}
      <button
        type="button"
        className="abs closing-fire-hit"
        onClick={stokeBonfire}
        aria-label="Stoke the Lohri bonfire"
        title="Tap fire to stoke the flames"
      >
        <SparkBurst trigger={fireBurst} />
      </button>

      {/* signature diamond flares flanking the fire */}
      <div className="abs plx closing-spark" style={css({ left: "58%", top: "80.5%", width: "9cqw", "--d": 12 })} aria-hidden>
        <div className="spark spark-soft" />
      </div>

      {/* Royal HAPPY LOHRI header */}
      <div className="abs plx closing-happy" style={css({ left: 0, top: "6.5%", width: "100%", "--d": 12, "--s": 3 })}>
        <Reveal fx="pop">
          <div className="happy">
            <h2 className="happy-float" style={{ margin: 0 }}>
              <Text3D
                id="happy"
                h={64}
                depth={2.2}
                lines={[
                  { text: "HAPPY", len: 74, size: 31, y: 26 },
                  { text: "LOHRI", len: 74, size: 31, y: 57 },
                ]}
              />
            </h2>
          </div>
          <p className="closing-hero-sub">✦ CELEBRATE VIRH’S 1ST LOHRI WITH US ✦</p>
        </Reveal>
      </div>

      {/* Royal Velvet & Gold Inline RSVP Pavilion Card */}
      <div className="abs z closing-rsvp-wrap" style={css({ left: "6%", top: "28%", width: "88%", "--z": 6 })}>
        <Reveal fx="flip" delay={100}>
          <div className={`rsvp-panel ${fireTransition ? "fire-morph" : ""} ${!editing && rsvp.sent ? "is-sent" : ""}`}>
            <div className="rsvp-panel-head">
              <span className="rsvp-kicker">{!editing && rsvp.sent ? "🔥 LOHRI RSVP" : "✦ KINDLY REPLY ✦"}</span>
              <span className={`rsvp-status-badge ${rsvp.sent ? "confirmed" : ""}`}>
                {rsvp.sent ? "SENT" : "13 Jan · 6:30 PM"}
              </span>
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
                  <span>{rsvp.sent ? "SENT · RESEND RSVP 🔥" : "SEND RSVP ✨"}</span>
                  <SparkBurst trigger={rsvpBurst} />
                </button>
              </>
            )}

            {/* Blazing Lohri fire sweep transition inside the RSVP card */}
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
