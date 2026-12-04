import { useState } from "react";
import garland from "../assets/garland.webp";
import garden from "../assets/garden.webp";
import dhol from "../assets/dhol.webp";
import { css, Embers, Lantern, MarigoldStrand, Petals, Reveal, Stars } from "../components/Decor";
import { Text3D } from "../components/Text3D";
import { playDholBeat } from "../utils/sound";

type DetailCard = {
  label: string;
  lines: string[];
  icon: "host" | "date" | "venue";
  href?: string;
  actionLabel?: string;
  ariaLabel?: string;
};

export const VENUE_MAP_URL =
  "https://www.google.com/maps/search/?api=1&query=Grand+Courtyard+%26+Gardens%2C+Amritsar";

export const LOHRI_CALENDAR_URL =
  "https://calendar.google.com/calendar/render?action=TEMPLATE&text=Virh%E2%80%99s+1st+Lohri+Celebration&dates=20270113T183000/20270113T223000&ctz=Asia/Kolkata&location=Grand+Courtyard+%26+Gardens%2C+Amritsar&details=Join+us+for+a+night+of+warmth%2C+blessings%2C+and+togetherness+as+we+celebrate+the+1st+Lohri+of+Virh+Singh+Bansal.";

const CARDS: DetailCard[] = [
  { label: "HOSTED BY", lines: ["Sdrn. Harjit Kaur &", "S. Davinder Singh Bansal"], icon: "host" },
  {
    label: "DATE & TIME",
    lines: ["13th January", "6:30 PM Onwards"],
    icon: "date",
    href: LOHRI_CALENDAR_URL,
    actionLabel: "Cal ↗",
    ariaLabel: "Add 13th January Lohri Celebration to Google Calendar",
  },
  {
    label: "VENUE",
    lines: ["Grand Courtyard &", "Gardens, Amritsar"],
    icon: "venue",
    href: VENUE_MAP_URL,
    actionLabel: "Map ↗",
    ariaLabel: "Open Grand Courtyard & Gardens, Amritsar on Google Maps",
  },
];

function DetailIcon({ kind }: { kind: DetailCard["icon"] }) {
  if (kind === "host") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 20.5s-7.5-4.7-7.5-10.2A4.3 4.3 0 0 1 12 7.5a4.3 4.3 0 0 1 7.5 2.8c0 5.5-7.5 10.2-7.5 10.2Z" />
      </svg>
    );
  }
  if (kind === "date") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
        <path d="M3.5 9.8h17M8 3v3.2M16 3v3.2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 21s6.5-5.8 6.5-11a6.5 6.5 0 1 0-13 0c0 5.2 6.5 11 6.5 11Z" />
      <circle cx="12" cy="10" r="2.3" />
    </svg>
  );
}

export function Details({ onNext }: { onNext: () => void }) {
  const [beat, setBeat] = useState(false);

  const triggerDhol = () => {
    playDholBeat();
    setBeat(false);
    requestAnimationFrame(() => setBeat(true));
    window.setTimeout(() => setBeat(false), 540);
  };

  return (
    <section data-sec className="sec sec-details" aria-label="Event details">
      <Stars count={24} seed={41} style={{ top: 0, height: "54%" }} />
      <Petals count={6} seed={53} style={{ top: "4%", height: "72%" }} />

      {/* twilight Punjabi courtyard & glowing diyas backdrop */}
      <img
        src={garden}
        alt="Twilight Punjabi courtyard pavilion with garden fairy lights and glowing earthen diyas"
        className="abs plx fade-top details-garden"
        style={css({ left: "-3%", width: "106%", bottom: "-1%", "--d": -5, "--s": -2, "--fade": "28%" })}
        draggable={false}
      />
      <div className="details-aura" aria-hidden />
      <div className="fire-glow diya-glow diya-glow-l" aria-hidden />
      <div className="fire-glow diya-glow diya-glow-r" aria-hidden />
      <Embers count={4} seed={61} className="diya-embers-l" style={{ left: "2%", width: "20%", bottom: "6%", height: "18%" }} />
      <Embers count={4} seed={73} className="diya-embers-r" style={{ right: "2%", width: "20%", bottom: "6%", height: "18%" }} />

      {/* garlands, side marigold strands & lanterns */}
      <img
        src={garland}
        alt=""
        className="abs plx"
        style={css({ left: "-35%", top: "-2cqw", width: "170%", filter: "brightness(.74) saturate(.9)", "--d": 4 })}
        draggable={false}
      />
      <MarigoldStrand count={6} size={2.7} delay={-0.6} style={css({ left: "1.2cqw", top: "13%" })} />
      <MarigoldStrand count={6} size={2.7} delay={-2.1} style={css({ right: "1.2cqw", top: "13%" })} />
      <Lantern x={11} len={36} w={8.2} d={12} delay={-1.2} dur={5} />
      <Lantern x={23} len={23} w={7.2} d={9} delay={-2.8} dur={4.4} />
      <Lantern x={77} len={23} w={7.2} d={9} delay={-0.6} dur={4.7} />
      <Lantern x={89} len={36} w={8.2} d={12} delay={-3.3} dur={5.2} />
      <div className="abs plx" style={css({ left: "-10%", top: "-0.8cqw", width: "120%", "--d": 10 })}>
        <img src={garland} alt="" className="garland-sway" style={{ display: "block", width: "100%" }} draggable={false} />
      </div>

      <div className="tilt3d">
        {/* blessing + 3D names */}
        <div className="abs z details-header" style={css({ left: 0, right: 0, top: "11%", textAlign: "center", "--z": 4 })}>
          <Reveal fx="rise">
            <p className="bless" style={{ marginTop: 0 }}>
              With the blessings
              <br />
              of Waheguru Ji...
            </p>
          </Reveal>
          <Reveal fx="pop" delay={180}>
            <h2 className="details-lohri" style={{ margin: "2.2cqw 0 0", lineHeight: 0 }}>
              <Text3D
                id="details-lohri"
                className="title-glow"
                h={18}
                depth={1.6}
                lines={[
                  {
                    text: "1st LOHRI",
                    parts: [{ text: "1" }, { text: "st", sup: true }, { text: " LOHRI" }],
                    size: 16.5,
                    y: 14.5,
                  },
                ]}
              />
            </h2>
          </Reveal>
          <Reveal fx="rise" delay={240}>
            <p className="beloved">OF OUR BELOVED SON,</p>
          </Reveal>
          <Reveal fx="pop" delay={320}>
            <div className="details-name" style={{ margin: "1.4cqw 0 0" }}>
              <Text3D
                id="details-name"
                className="title-glow"
                h={31.5}
                depth={1.8}
                lines={[
                  { text: "VIRH SINGH", len: 74, size: 15.2, y: 13 },
                  { text: "BANSAL", len: 52, size: 15.2, y: 27.8 },
                ]}
              />
            </div>
          </Reveal>
        </div>

        {/* floating 3D velvet & gold glass cards */}
        <div className="abs z details-cards-stack" style={css({ left: "9%", top: "40%", width: "82%", "--z": 7 })}>
          {CARDS.map((c, i) => {
            const inner = (
              <>
                <div className="velvet-icon" aria-hidden>
                  <DetailIcon kind={c.icon} />
                </div>
                <div className="velvet-body">
                  <span className="velvet-label">{c.label}</span>
                  <span className="velvet-text">
                    {c.lines.map((l) => (
                      <span key={l}>{l}</span>
                    ))}
                  </span>
                </div>
              </>
            );
            return (
              <Reveal
                key={c.label}
                fx="flip"
                delay={i * 120}
                className={`velvet-card ${c.href ? "velvet-card-link" : ""}`}
              >
                {c.href ? (
                  <a
                    href={c.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="velvet-link"
                    aria-label={c.ariaLabel}
                    title={c.ariaLabel}
                  >
                    {inner}
                    <span className="velvet-map-pill" aria-hidden>
                      {c.actionLabel}
                    </span>
                  </a>
                ) : (
                  inner
                )}
              </Reveal>
            );
          })}
        </div>
      </div>

      <div
        className="abs"
        style={{
          left: 0,
          right: 0,
          bottom: 0,
          height: "14%",
          background: "linear-gradient(transparent, rgba(16, 10, 38, 0.85))",
          pointerEvents: "none",
        }}
      />

      <div className="abs plx details-dhol" style={css({ left: "34%", bottom: "6%", width: "32cqw", "--d": 16 })}>
        <button
          type="button"
          className={`dhol-btn ${beat ? "beat" : ""}`}
          aria-label="Beat the dhol"
          title="Tap to beat the dhol"
          onClick={triggerDhol}
        >
          {beat && <span className="dhol-wave" aria-hidden />}
          <img src={dhol} alt="" draggable={false} />
        </button>
      </div>

      <button type="button" className="hint" style={{ top: "96.2%" }} onClick={onNext}>
        Scroll for RSVP &amp; Wishes
      </button>
    </section>
  );
}
