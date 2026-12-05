import { useEffect, useRef, useState } from "react";
import garland from "../assets/garland.webp";
import terrace from "../assets/terrace.webp";
import prasadThali from "../assets/prasad-thali.webp";
import peanutImg from "../assets/peanut.webp";
import { css, Embers, Lantern, Petals, SparkBurst, Stars } from "../components/Decor";
import { playFireWhoosh, playSoftPop } from "../utils/sound";

const PLAQUE =
  "M150,6 C166,26 188,34 212,34 C248,34 270,52 272,82 C273,96 268,106 282,120 C298,138 298,162 282,180 C268,194 273,204 272,218 C270,248 248,266 212,266 C188,266 166,274 150,294 C134,274 112,266 88,266 C52,266 30,248 28,218 C27,204 32,194 18,180 C2,162 2,138 18,120 C32,106 27,96 28,82 C30,52 52,34 88,34 C112,34 134,26 150,6 Z";

type OfferingKind = "thali" | "popcorn" | "peanuts" | "rewri" | "gajak" | "laddoo";

type Offering = {
  id: number;
  kind: OfferingKind;
  fromX: number;
};

const LOHRI_ITEMS: { id: Exclude<OfferingKind, "thali">; label: string; startX: number }[] = [
  { id: "popcorn", label: "Popcorn", startX: 16 },
  { id: "peanuts", label: "Peanuts", startX: 33 },
  { id: "rewri", label: "Rewri", startX: 50 },
  { id: "gajak", label: "Gajak", startX: 67 },
  { id: "laddoo", label: "Laddoo", startX: 84 },
];

function OfferingIcon({ kind }: { kind: Exclude<OfferingKind, "thali"> }) {
  if (kind === "popcorn") {
    return (
      <svg viewBox="0 0 40 40" aria-hidden>
        <g stroke="#d19a2e" strokeWidth="0.9">
          <circle cx="13" cy="24" r="5" fill="#fff4c4" />
          <circle cx="10.5" cy="21" r="3.4" fill="#fffbeb" />
          <circle cx="15.8" cy="21.5" r="3.2" fill="#ffe99c" />
          <circle cx="25.5" cy="24.5" r="5.2" fill="#fff2bc" />
          <circle cx="28" cy="21" r="3.4" fill="#fffdf2" />
          <circle cx="22.8" cy="21.5" r="3.2" fill="#ffe68c" />
          <circle cx="19.5" cy="25.5" r="4.8" fill="#ffe89e" />
          <circle cx="19.5" cy="15.5" r="5.5" fill="#fffdf0" />
          <circle cx="16.2" cy="13.5" r="3.6" fill="#ffffff" />
          <circle cx="23" cy="14" r="3.5" fill="#fff3bd" />
          <circle cx="19.8" cy="11.5" r="3.2" fill="#fff9db" />
        </g>
        <circle cx="19.5" cy="15.2" r="1.4" fill="#e8a528" opacity="0.7" />
        <circle cx="13.2" cy="24" r="1.2" fill="#e8a528" opacity="0.65" />
        <circle cx="25.5" cy="24.2" r="1.2" fill="#e8a528" opacity="0.65" />
      </svg>
    );
  }
  if (kind === "peanuts") return <img src={peanutImg} alt="" draggable={false} />;
  if (kind === "rewri") {
    return (
      <svg viewBox="0 0 40 40" aria-hidden>
        <ellipse cx="14" cy="24" rx="8" ry="6" fill="#fff6e0" stroke="#c89e5a" strokeWidth="1.4" />
        <ellipse cx="26" cy="23" rx="8" ry="6" fill="#fff2d2" stroke="#c89e5a" strokeWidth="1.4" />
        <ellipse cx="20" cy="15" rx="8.5" ry="6.2" fill="#fffdf6" stroke="#c89e5a" strokeWidth="1.4" />
        <circle cx="18" cy="14" r="1" fill="#d9ad64" />
        <circle cx="22.5" cy="16" r="1" fill="#d9ad64" />
        <circle cx="14" cy="23.5" r="1" fill="#d9ad64" />
      </svg>
    );
  }
  if (kind === "gajak") {
    return (
      <svg viewBox="0 0 40 40" aria-hidden>
        <rect x="7" y="13" width="22" height="16" rx="3" transform="rotate(-10 18 21)" fill="#d67f1e" stroke="#ffd885" strokeWidth="1.4" />
        <rect x="11" y="11" width="22" height="16" rx="3" transform="rotate(6 22 19)" fill="#f0a22e" stroke="#ffe49e" strokeWidth="1.4" />
        <circle cx="18" cy="17" r="1.3" fill="#fff3cc" />
        <circle cx="24" cy="20" r="1.4" fill="#fff3cc" />
        <circle cx="21" cy="22.5" r="1.1" fill="#fff3cc" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 40 40" aria-hidden>
      <circle cx="14" cy="24" r="7.5" fill="#f2b85c" stroke="#9e5a16" strokeWidth="1.3" />
      <circle cx="26" cy="24" r="7.5" fill="#f7c66e" stroke="#9e5a16" strokeWidth="1.3" />
      <circle cx="20" cy="15" r="8" fill="#ffd98a" stroke="#9e5a16" strokeWidth="1.3" />
      <circle cx="17" cy="13" r="1.4" fill="#fff8df" />
      <circle cx="22" cy="16" r="1.3" fill="#fff8df" />
      <circle cx="15" cy="23" r="1.2" fill="#fff8df" />
    </svg>
  );
}

function Plaque({ spin, onSpin }: { spin: boolean; onSpin: () => void }) {
  return (
    <div className="plaque-bob">
      <div
        className={`plaque ${spin ? "plaque-spin" : ""}`}
        onClick={onSpin}
        role="button"
        tabIndex={0}
        aria-label="Spin 3D celebration plaque"
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSpin();
          }
        }}
      >
        <svg className="plaque-layer plaque-shadow" viewBox="0 0 300 300" aria-hidden>
          <path d={PLAQUE} fill="#120838" />
        </svg>
        {/* Ornate pearl-and-gold reverse face so mid-spin never shows a blank slab */}
        <svg className="plaque-layer plaque-back-face" viewBox="0 0 300 300" aria-hidden>
          <path d={PLAQUE} fill="#d7a84b" />
          <path d={PLAQUE} fill="#f8f2fa" transform="translate(150 150) scale(0.925) translate(-150 -150)" />
          <path
            d={PLAQUE}
            fill="none"
            stroke="#d7a84b"
            strokeWidth="2.4"
            transform="translate(150 150) scale(0.855) translate(-150 -150)"
          />
        </svg>
        <div className="plaque-text plaque-text-back" aria-hidden>
          <span style={{ fontSize: "calc(11.2 * var(--pl-s, 1) * var(--u, 1cqw))" }}>Our</span>
          <span style={{ fontSize: "calc(11.2 * var(--pl-s, 1) * var(--u, 1cqw))" }}>Little One’s</span>
          <span style={{ fontSize: "calc(15.4 * var(--pl-s, 1) * var(--u, 1cqw))" }}>1st Lohri</span>
          <span style={{ fontSize: "calc(12 * var(--pl-s, 1) * var(--u, 1cqw))" }}>Celebration</span>
        </div>
        {[6, 5, 4, 3, 2, 1].map((i) => (
          <svg
            key={i}
            className="plaque-layer"
            viewBox="0 0 300 300"
            style={{ transform: `translateZ(${-i * 0.55}cqw)` }}
            aria-hidden
          >
            <path d={PLAQUE} fill={i > 3 ? "#8a5c18" : "#c29238"} />
          </svg>
        ))}
        <svg className="plaque-layer" viewBox="0 0 300 300" aria-hidden>
          <defs>
            <linearGradient id="pl-gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fff4c4" />
              <stop offset="0.25" stopColor="#e5bb5c" />
              <stop offset="0.5" stopColor="#fdeaa6" />
              <stop offset="0.75" stopColor="#ca9636" />
              <stop offset="1" stopColor="#f5db8c" />
            </linearGradient>
            <radialGradient id="pl-pearl" cx="0.42" cy="0.3" r="0.85">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.55" stopColor="#f8f2fa" />
              <stop offset="1" stopColor="#dcd1ea" />
            </radialGradient>
            <linearGradient id="pl-sheen" x1="-0.3" y1="0" x2="0.2" y2="0.5">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="0.4" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#fffbe6" stopOpacity="0.55" />
              <stop offset="0.6" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
              <animateTransform
                attributeName="gradientTransform"
                type="translate"
                from="-1.3 0"
                to="2.3 0"
                dur="5.2s"
                repeatCount="indefinite"
              />
            </linearGradient>
          </defs>
          <path d={PLAQUE} fill="url(#pl-gold)" />
          <path d={PLAQUE} fill="url(#pl-pearl)" transform="translate(150 150) scale(0.925) translate(-150 -150)" />
          <path d={PLAQUE} fill="url(#pl-sheen)" transform="translate(150 150) scale(0.925) translate(-150 -150)" />
          <path
            d={PLAQUE}
            fill="none"
            stroke="url(#pl-gold)"
            strokeWidth="2.4"
            transform="translate(150 150) scale(0.855) translate(-150 -150)"
          />
        </svg>
        <h1 className="plaque-text">
          <span style={{ fontSize: "calc(11.2 * var(--pl-s, 1) * var(--u, 1cqw))" }}>Our</span>
          <span style={{ fontSize: "calc(11.2 * var(--pl-s, 1) * var(--u, 1cqw))" }}>Little One’s</span>
          <span style={{ fontSize: "calc(15.4 * var(--pl-s, 1) * var(--u, 1cqw))" }}>1st Lohri</span>
          <span style={{ fontSize: "calc(12 * var(--pl-s, 1) * var(--u, 1cqw))" }}>Celebration</span>
        </h1>
      </div>
    </div>
  );
}

export function Intro({ onOpen, onNext }: { onOpen: () => void; onNext?: () => void }) {
  const [spin, setSpin] = useState(false);
  const [offerings, setOfferings] = useState<Offering[]>([]);
  const [thaliToss, setThaliToss] = useState(false);
  const [fireBurst, setFireBurst] = useState(0);
  const [fireSurge, setFireSurge] = useState(false);
  const [fuelLevel, setFuelLevel] = useState(0);
  const [offeredCount, setOfferedCount] = useState(0);
  const surgeTimer = useRef(0);
  const fuelTimer = useRef(0);
  const tossTimer = useRef(0);
  const spinTimer = useRef(0);
  const nextId = useRef(1);

  useEffect(() => {
    return () => {
      window.clearTimeout(surgeTimer.current);
      window.clearTimeout(fuelTimer.current);
      window.clearTimeout(tossTimer.current);
      window.clearTimeout(spinTimer.current);
    };
  }, []);

  const triggerSpin = () => {
    playSoftPop();
    setSpin(false);
    window.clearTimeout(spinTimer.current);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setSpin(true);
        spinTimer.current = window.setTimeout(() => setSpin(false), 1300);
      });
    });
  };

  const boostFire = () => {
    playFireWhoosh();
    setFireBurst((b) => b + 1);
    setFireSurge(true);
    setFuelLevel((f) => Math.min(4, f + 1));

    window.clearTimeout(surgeTimer.current);
    surgeTimer.current = window.setTimeout(() => setFireSurge(false), 1150);

    window.clearTimeout(fuelTimer.current);
    fuelTimer.current = window.setTimeout(() => {
      setFuelLevel((f) => Math.max(0, f - 1));
    }, 3200);
  };

  const triggerOffering = (kind: OfferingKind, fromX = 78) => {
    playSoftPop();
    const id = nextId.current++;
    setOfferings((prev) => [...prev, { id, kind, fromX }]);
    setOfferedCount((c) => c + 1);

    if (kind === "thali") {
      setThaliToss(false);
      window.clearTimeout(tossTimer.current);
      requestAnimationFrame(() => {
        setThaliToss(true);
        tossTimer.current = window.setTimeout(() => setThaliToss(false), 480);
      });
    }

    window.setTimeout(() => {
      boostFire();
    }, 260);

    window.setTimeout(() => {
      setOfferings((prev) => prev.filter((o) => o.id !== id));
    }, 700);
  };

  return (
    <section data-sec className="sec sec-intro" aria-label="Intro">
      <Stars count={28} seed={11} style={{ top: 0, height: "48%" }} />
      <Petals count={6} seed={17} style={{ top: "4%", height: "62%" }} />

      {/* Original terrace scene with live animated flames overlaid on the bonfire */}
      <div className="abs plx intro-terrace-wrap" style={css({ left: "-3%", width: "106%", bottom: "-1.5%", "--d": -5, "--s": -3 })}>
        <div
          className="terrace-inner"
          style={css({
            "--fuel-sx": (1 + fuelLevel * 0.1).toFixed(2),
            "--fuel-sy": (1 + fuelLevel * 0.16).toFixed(2),
          })}
        >
          <img
            src={terrace}
            alt="Festive palace terrace overlooking twilight hills with glowing Lohri bonfire"
            className="terrace-base fade-top"
            style={css({ "--fade": "28%" })}
            draggable={false}
          />

          {/* Subtle interactive glow + spark burst over the original terrace fire */}
          <div
            className={`fire-glow intro-glow ${fireSurge ? "fire-glow-surge" : ""} ${fuelLevel > 0 ? "intro-glow-fueled" : ""}`}
            style={{ left: "16%", top: "45%", width: "68%", height: "36%" }}
          />
          <button
            type="button"
            className={`abs intro-bonfire-btn ${fireSurge ? "bonfire-img-surge" : ""}`}
            onClick={boostFire}
            aria-label="Stoke the Lohri bonfire"
            title="Tap bonfire to stoke the flames"
          >
            <SparkBurst trigger={fireBurst} />
          </button>
          <Embers count={12} seed={5} style={{ left: "30%", width: "40%", top: "38%", height: "26%" }} />

          {/* firecracker spark anchored to the left terrace pillar finial */}
          <div className="abs plx intro-spark" style={css({ left: "14.5%", top: "45.2%", width: "9cqw", "--d": 12, "--s": -2 })} aria-hidden>
            <div className="spark" />
          </div>

          {/* interactive Lohri Prasad Thali anchored on the right courtyard tiles */}
          <div className="abs plx intro-thali" style={css({ left: "65.5%", top: "63.8%", width: "28%", "--d": 14, "--s": -3 })}>
            <button
              type="button"
              className={`prop-float snack-btn thali-btn ${thaliToss ? "thali-toss" : ""}`}
              style={css({ "--t": "4.2s", "--r": "-4deg" })}
              onClick={() => triggerOffering("thali")}
              aria-label="Offer Lohri Prasad Thali to the bonfire"
              title="Tap to offer Prasad to the fire"
            >
              <span className="thali-glow" aria-hidden />
              <img src={prasadThali} alt="Traditional Lohri Prasad Thali with murmura laddoo, chikki, gajak, peanuts and rewri" draggable={false} />
              <span className="thali-hint">Tap to Offer</span>
            </button>
          </div>

          {/* tossed offerings arcing cleanly into the bonfire inside terrace-inner */}
          {offerings.map((o) => (
            <span
              key={o.id}
              className={`abs offering-prasad ${o.kind !== "thali" ? `offer-kind-${o.kind}` : ""}`}
              style={css({ "--from-x": `${o.fromX}%`, "--from-y": o.kind === "thali" ? "69%" : "77%" })}
              aria-hidden
            >
              <span className="prasad-morsel pm-1" />
              <span className="prasad-morsel pm-2" />
              <span className="prasad-morsel pm-3" />
              {o.kind === "thali" && <span className="prasad-morsel pm-4" />}
            </span>
          ))}
        </div>
      </div>

      {/* festive marigold garlands & hanging brass lanterns */}
      <img
        src={garland}
        alt=""
        className="abs plx"
        style={css({ left: "-35%", top: "-2.4cqw", width: "170%", filter: "brightness(.74) saturate(.9)", "--d": 4 })}
        draggable={false}
      />
      <Lantern x={10} len={43} w={9.5} d={14} delay={-1.2} dur={5.2} />
      <Lantern x={26} len={30} w={8.5} d={10} delay={-2.6} dur={4.4} />
      <Lantern x={74} len={30} w={8.5} d={10} delay={-0.4} dur={4.8} />
      <Lantern x={90} len={43} w={9.5} d={14} delay={-3.1} dur={5} />
      <div className="abs plx" style={css({ left: "-12%", top: "-1.8cqw", width: "124%", "--d": 10 })}>
        <img src={garland} alt="" className="garland-sway" style={{ display: "block", width: "100%" }} draggable={false} />
      </div>

      {/* 3D scalloped plaque */}
      <div className="abs plx intro-plaque" style={css({ left: "5.5%", top: "26.6%", width: "89%", "--d": 16, "--s": 3 })}>
        <Plaque spin={spin} onSpin={triggerSpin} />
      </div>

      <div
        className="abs"
        style={{ left: 0, right: 0, bottom: 0, height: "16%", background: "linear-gradient(transparent, rgba(22,16,62,.86))", pointerEvents: "none" }}
      />

      {/* Separate golden brass plates for every traditional Lohri fire offering */}
      <div className="abs offerings-dock" role="region" aria-label="Separate plates of Lohri fire offerings">
        <div className="offerings-dock-head">
          <span>✦ OFFER IN SEPARATE PLATES ✦</span>
          {offeredCount > 0 && <span className="offered-pill">🔥 {offeredCount} Offered</span>}
        </div>
        <div className="offerings-row">
          {LOHRI_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className="offer-tile brass-plate"
              onClick={() => triggerOffering(item.id, item.startX)}
              aria-label={`Offer ${item.label} plate to the Lohri fire`}
              title={`Tap ${item.label} plate to offer`}
            >
              <span className="brass-plate-dish">
                <span className="offer-icon">
                  <OfferingIcon kind={item.id} />
                </span>
              </span>
              <span className="offer-name">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      <button type="button" className="hint" style={{ top: "95.9%" }} onClick={() => (onNext ? onNext() : onOpen())}>
        Scroll to Join the Festivities
      </button>
    </section>
  );
}
