import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import lanternImg from "../assets/lantern.webp";
import skyImg from "../assets/skylantern.webp";
import { playSoftPop } from "../utils/sound";

/** Inline style helper that allows CSS custom properties. */
export const css = (o: Record<string, string | number | undefined>) => o as CSSProperties;

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function Stars({ count, seed, style }: { count: number; seed: number; style?: CSSProperties }) {
  const stars = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: count }, (_, i) => ({
      x: r() * 100,
      y: r() * 100,
      s: 0.35 + r() * 0.75,
      t: 2 + r() * 3.2,
      dl: -r() * 5,
      warm: i % 5 === 0,
    }));
  }, [count, seed]);

  return (
    <div className="abs" style={{ left: 0, right: 0, pointerEvents: "none", ...style }} aria-hidden>
      {stars.map((s, i) => (
        <span
          key={i}
          className={`star ${s.warm ? "star-warm" : ""}`}
          style={css({
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: `${s.s}cqw`,
            height: `${s.s}cqw`,
            "--t": `${s.t}s`,
            "--dl": `${s.dl}s`,
          })}
        />
      ))}
    </div>
  );
}

export function Embers({
  count,
  seed,
  style,
  className = "",
}: {
  count: number;
  seed: number;
  style?: CSSProperties;
  className?: string;
}) {
  const embers = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: count }, () => ({
      x: 10 + r() * 80,
      s: 0.7 + r() * 1.4,
      t: 2.8 + r() * 3.2,
      dl: -r() * 6,
      dx: (r() - 0.5) * 24,
    }));
  }, [count, seed]);

  return (
    <div className={`abs ${className}`} style={{ pointerEvents: "none", ...style }} aria-hidden>
      {embers.map((e, i) => (
        <span
          key={i}
          className="ember"
          style={css({
            left: `${e.x}%`,
            width: `${e.s}cqw`,
            height: `${e.s}cqw`,
            "--t": `${e.t}s`,
            "--dl": `${e.dl}s`,
            "--dx": `${e.dx}cqw`,
          })}
        />
      ))}
    </div>
  );
}

/** Layered animated translucent flames to bring bonfire logs and illustrations to life. */
export function BonfireFlames({
  style,
  scale = 1,
  className = "",
  roaring = false,
}: {
  style?: CSSProperties;
  scale?: number;
  className?: string;
  roaring?: boolean;
}) {
  const uid = useId();
  const outerId = `${uid}-outer`;
  const midId = `${uid}-mid`;
  const coreId = `${uid}-core`;

  return (
    <div
      className={`abs bonfire-flames ${roaring ? "bonfire-roaring" : ""} ${className}`}
      style={{ pointerEvents: "none", transform: `scale(${scale})`, ...style }}
      aria-hidden
    >
      <svg viewBox="0 0 140 160" className="bonfire-svg" preserveAspectRatio="xMidYMax meet">
        <defs>
          <radialGradient id={outerId} cx="0.5" cy="0.72" r="0.6">
            <stop offset="0" stopColor="#ffcc33" stopOpacity="0.92" />
            <stop offset="0.46" stopColor="#ff6f00" stopOpacity="0.75" />
            <stop offset="0.82" stopColor="#e63200" stopOpacity="0.28" />
            <stop offset="1" stopColor="#cc2200" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={midId} cx="0.5" cy="0.75" r="0.56">
            <stop offset="0" stopColor="#fff28a" stopOpacity="0.96" />
            <stop offset="0.45" stopColor="#ff9914" stopOpacity="0.78" />
            <stop offset="0.85" stopColor="#ff5500" stopOpacity="0.2" />
            <stop offset="1" stopColor="#ff4500" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={coreId} cx="0.5" cy="0.8" r="0.52">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.96" />
            <stop offset="0.44" stopColor="#fff39e" stopOpacity="0.82" />
            <stop offset="0.86" stopColor="#ffa21f" stopOpacity="0.2" />
            <stop offset="1" stopColor="#ff7b00" stopOpacity="0" />
          </radialGradient>
        </defs>

        <path
          className="flame-tongue flame-a"
          d="M70,12 C88,46 110,74 105,118 C101,142 86,154 70,154 C52,154 37,140 35,116 C33,80 54,50 70,12 Z"
          fill={`url(#${outerId})`}
        />
        <path
          className="flame-tongue flame-b"
          d="M52,42 C66,70 84,92 78,128 C74,144 62,152 50,152 C36,152 24,136 27,112 C29,82 40,64 52,42 Z"
          fill={`url(#${outerId})`}
        />
        <path
          className="flame-tongue flame-c"
          d="M88,38 C102,66 116,90 110,124 C106,142 94,152 82,152 C68,152 58,136 62,110 C64,80 76,60 88,38 Z"
          fill={`url(#${outerId})`}
        />
        {roaring && (
          <>
            <path
              className="flame-tongue flame-d"
              d="M64,22 C74,50 86,78 82,116 C79,138 69,148 58,148 C46,148 38,132 40,108 C42,78 54,48 64,22 Z"
              fill={`url(#${midId})`}
            />
            <path
              className="flame-tongue flame-e"
              d="M78,28 C90,56 98,84 94,120 C90,140 80,148 70,148 C58,148 52,132 54,106 C56,78 68,52 78,28 Z"
              fill={`url(#${midId})`}
            />
            <circle className="flame-drop flame-drop-1" cx="62" cy="44" r="3.2" fill="#ffd859" />
            <circle className="flame-drop flame-drop-2" cx="80" cy="52" r="2.6" fill="#ff9f2e" />
          </>
        )}
        <path
          className="flame-tongue flame-core-tongue"
          d="M70,56 C82,82 92,106 86,132 C82,146 76,152 70,152 C62,152 54,142 52,126 C50,102 60,80 70,56 Z"
          fill={`url(#${coreId})`}
        />
      </svg>
    </div>
  );
}

/** Gently falling marigold petals and warm golden motes. */
export function Petals({ count, seed, style }: { count: number; seed: number; style?: CSSProperties }) {
  const petals = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: count }, (_, i) => ({
      x: 5 + r() * 90,
      w: 1.4 + r() * 1.4,
      t: 6 + r() * 5,
      dl: -r() * 9,
      dx: (r() - 0.5) * 18,
      rot: Math.round(r() * 360),
      tone: i % 2 === 0 ? "orange" : "gold",
    }));
  }, [count, seed]);

  return (
    <div className="abs" style={{ left: 0, right: 0, pointerEvents: "none", overflow: "hidden", ...style }} aria-hidden>
      {petals.map((p, i) => (
        <span
          key={i}
          className={`petal petal-${p.tone}`}
          style={css({
            left: `${p.x}%`,
            width: `${p.w}cqw`,
            height: `${p.w * 0.65}cqw`,
            "--t": `${p.t}s`,
            "--dl": `${p.dl}s`,
            "--dx": `${p.dx}cqw`,
            "--rot": `${p.rot}deg`,
          })}
        />
      ))}
    </div>
  );
}

/** Adds `.in` once the element scrolls into view (or immediately if visible in showcase mode). */
export function Reveal({
  children,
  className = "",
  style,
  fx,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  fx?: "pop" | "rise" | "flip";
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: "220px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`rv ${seen ? "in" : ""} ${className}`}
      data-fx={fx}
      style={{ ...style, ...css({ "--dl": `${delay}ms` }) }}
    >
      {children}
    </div>
  );
}

const BURST_POINTS = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2;
  const r = 24 + (i % 3) * 10;
  return {
    bx: `${(Math.cos(a) * r).toFixed(1)}cqw`,
    by: `${(Math.sin(a) * r * 0.85).toFixed(1)}cqw`,
    dl: `${(i % 4) * 35}ms`,
  };
});

/** Celebratory burst of golden sparks triggered by incrementing `trigger`. */
export function SparkBurst({ trigger }: { trigger: number }) {
  if (trigger <= 0) return null;
  return (
    <>
      {BURST_POINTS.map((b, i) => (
        <span
          key={`${trigger}-${i}`}
          className="burst"
          style={css({ "--bx": b.bx, "--by": b.by, animationDelay: b.dl })}
          aria-hidden
        />
      ))}
    </>
  );
}

/** Hanging brass lantern with warm ambient glow and tap-to-swing pendulum physics. */
export function Lantern({
  x,
  len,
  w,
  d = 8,
  delay = 0,
  dur = 4.5,
}: {
  x: number;
  len: number;
  w: number;
  d?: number;
  delay?: number;
  dur?: number;
}) {
  const [swingKey, setSwingKey] = useState(0);
  const [swinging, setSwinging] = useState(false);
  const swingTimer = useRef(0);

  useEffect(() => () => window.clearTimeout(swingTimer.current), []);

  const triggerSwing = () => {
    playSoftPop();
    setSwingKey((k) => k + 1);
    setSwinging(false);
    window.clearTimeout(swingTimer.current);
    requestAnimationFrame(() => {
      setSwinging(true);
      swingTimer.current = window.setTimeout(() => setSwinging(false), 1850);
    });
  };

  return (
    <div className="abs plx lantern-anchor" style={css({ left: `${x}%`, top: 0, "--d": d, "--s": -1.2 })}>
      <div className="lantern-sway" style={css({ "--t": `${dur}s`, "--dl": `${delay}s` })}>
        <div className={`lantern-tap-pivot ${swinging ? "lantern-tapped" : ""}`}>
          <span
            className="lantern-string"
            style={{ height: `calc((${len} * var(--l-scale, 1) + 2.6) * var(--u, 1cqw))` }}
            aria-hidden
          />
          <button
            type="button"
            className={`lantern-body lantern-btn ${swinging ? "lit" : ""}`}
            style={{
              width: `calc(${w} * var(--u, 1cqw))`,
              marginLeft: `calc(${-w / 2} * var(--u, 1cqw))`,
              marginTop: `calc(${len} * var(--l-scale, 1) * var(--u, 1cqw))`,
            }}
            onClick={triggerSwing}
            aria-label="Tap brass lantern to swing and glow"
            title="Tap lamp to swing"
          >
            <span className="lantern-glow" aria-hidden />
            <span className="lantern-core-glow" aria-hidden />
            <img src={lanternImg} alt="" draggable={false} />
            <SparkBurst trigger={swingKey} />
          </button>
        </div>
      </div>
    </div>
  );
}

export function SkyLantern({
  x,
  y,
  size,
  seed,
}: {
  x: number;
  y: number;
  size: number;
  seed: number;
}) {
  const r = rng(seed * 97 + 13);
  const dur = 6.5 + r() * 5.5;
  const delay = -r() * 10;
  const dx = 0.8 + r() * 1.8;
  const far = size < 5;

  return (
    <div
      className="abs plx"
      style={css({
        left: `${x}%`,
        top: `${y}%`,
        width: `calc(${size} * var(--u, 1cqw))`,
        marginLeft: `calc(${-size / 2} * var(--u, 1cqw))`,
        opacity: far ? 0.84 : 1,
        "--d": Math.round(size * 2.2),
        "--s": -size * 0.9,
      })}
      aria-hidden
    >
      <div className="skyl" style={css({ "--t": `${dur}s`, "--dl": `${delay}s`, "--dx": `${dx}cqw` })}>
        <span className="skyl-glow" style={css({ "--dl": `${delay}s` })} />
        <img src={skyImg} alt="" draggable={false} />
      </div>
    </div>
  );
}

export function MarigoldStrand({
  count,
  size,
  delay = 0,
  style,
}: {
  count: number;
  size: number;
  delay?: number;
  style?: CSSProperties;
}) {
  return (
    <div
      className="abs marigold-strand"
      style={css({ width: `calc(${size} * var(--u, 1cqw))`, "--dl": `${delay}s`, ...style })}
      aria-hidden
    >
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className="marigold"
          style={{ width: `calc(${size} * var(--u, 1cqw))`, height: `calc(${size} * var(--u, 1cqw))` }}
        />
      ))}
    </div>
  );
}

const FLAG_COLORS = ["#ff4d6d", "#ffb703", "#35c2d6", "#ff7b25", "#7ac74f", "#f15bb5", "#5b7cff", "#ffd60a"];

type Pt = [number, number];

/** A string of triangular flags along a quadratic curve (SVG user units). */
export function BuntingString({
  p0,
  c,
  p1,
  n,
  size,
  offset = 0,
  dim = false,
}: {
  p0: Pt;
  c: Pt;
  p1: Pt;
  n: number;
  size: number;
  offset?: number;
  dim?: boolean;
}) {
  const flags = Array.from({ length: n }, (_, i) => {
    const t = (i + 0.5) / n;
    const u = 1 - t;
    const x = u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0];
    const y = u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1];
    const dx = 2 * u * (c[0] - p0[0]) + 2 * t * (p1[0] - c[0]);
    const dy = 2 * u * (c[1] - p0[1]) + 2 * t * (p1[1] - c[1]);
    return { x, y, ang: (Math.atan2(dy, dx) * 180) / Math.PI, color: FLAG_COLORS[(i + offset) % FLAG_COLORS.length] };
  });
  const h = size * 1.25;

  return (
    <g opacity={dim ? 0.8 : 1}>
      <path
        d={`M${p0[0]},${p0[1]} Q${c[0]},${c[1]} ${p1[0]},${p1[1]}`}
        stroke="#f1dfb0"
        strokeWidth={0.35}
        fill="none"
      />
      {flags.map((f, i) => (
        <g key={i} transform={`translate(${f.x.toFixed(2)} ${f.y.toFixed(2)}) rotate(${f.ang.toFixed(1)})`}>
          <g className="flag" style={css({ "--dl": `${-(i * 0.37) % 2.2}s` })}>
            <path d={`M${-size / 2},0 L${size / 2},0 L0,${h} Z`} fill={f.color} />
            <path d={`M0,0 L${size / 2},0 L0,${h} Z`} fill="#000" opacity={0.16} />
            <path d={`M${-size / 2},0 L${size / 2},0 L${size / 2 - 0.5},0.9 L${-size / 2 + 0.5},0.9 Z`} fill="#fff" opacity={0.3} />
          </g>
        </g>
      ))}
    </g>
  );
}

/** Lightweight looping transparent WebM video that auto-pauses when off-screen. */
export function LoopVideo({
  src,
  className,
  label,
  style,
}: {
  src: string;
  className?: string;
  label?: string;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.pause();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            requestAnimationFrame(() => {
              void el.play().catch(() => { });
            });
          } else {
            el.pause();
          }
        }
      },
      { rootMargin: "320px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      src={src}
      className={className}
      style={style}
      autoPlay
      loop
      muted
      playsInline
      disablePictureInPicture
      preload="auto"
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
}
