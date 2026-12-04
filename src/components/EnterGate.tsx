import { useState } from "react";
import garland from "../assets/garland.webp";
import unlitLogs from "../assets/unlit-logs.webp";
import bornfireVideo from "../assets/bornfire.webm";
import { playFireWhoosh } from "../utils/sound";
import { Embers, Lantern, LoopVideo, SparkBurst, Stars } from "./Decor";

export function EnterGate({ onEnter }: { onEnter: () => void }) {
  const [lit, setLit] = useState(false);
  const [opening, setOpening] = useState(false);
  const [burst, setBurst] = useState(0);

  const handleLightFire = () => {
    if (lit) return;
    setLit(true);
    setBurst((b) => b + 1);
    playFireWhoosh();
    onEnter();
    window.setTimeout(() => setOpening(true), 2000);
  };

  return (
    <div
      className={`enter-gate ${lit ? "enter-lit" : ""} ${opening ? "enter-opening" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Light the fire to enter"
    >
      {/* 3D parting royal doors */}
      <div className="gate-doors" aria-hidden>
        <div className="gate-door gate-door-left">
          <div className="gate-door-trim" />
        </div>
        <div className="gate-door gate-door-right">
          <div className="gate-door-trim" />
        </div>
      </div>

      {/* atmospheric night sky, garlands & lanterns */}
      <div className="gate-fx" aria-hidden>
        <Stars count={24} seed={91} style={{ top: 0, height: "66%" }} />
        <div className={`gate-fire-aura ${lit ? "lit" : ""}`} />
        <Embers count={lit ? 16 : 5} seed={63} style={{ left: "20%", width: "60%", bottom: "16%", height: "44%" }} />
        <Lantern x={14} len={32} w={8.5} d={10} delay={-1.1} dur={4.8} />
        <Lantern x={86} len={32} w={8.5} d={10} delay={-2.5} dur={5.1} />
        <div className="abs" style={{ left: "-12%", top: "-1cqw", width: "124%" }}>
          <img
            src={garland}
            alt=""
            className="gate-garland garland-sway"
            draggable={false}
          />
        </div>
      </div>

      {/* minimal Light-the-Fire centerpiece & single CTA */}
      <div className="gate-content gate-fire-stage">
        <button
          type="button"
          className="gate-pit-btn"
          onClick={handleLightFire}
          aria-label="Light the Lohri fire"
        >
          <span className={`gate-ember-bed ${lit ? "lit" : ""}`} aria-hidden />
          <img src={unlitLogs} alt="" className={`gate-logs-img ${lit ? "lit-fade" : ""}`} draggable={false} />
          <div className={`gate-video-blaze ${lit ? "lit" : ""}`} aria-hidden>
            <LoopVideo src={bornfireVideo} className="gate-bornfire-video" />
          </div>
          <SparkBurst trigger={burst} />
        </button>

        <button type="button" className="enter-btn" onClick={handleLightFire}>
          <span className="enter-btn-main">{lit ? "Blessing the Sacred Fire..." : "Light the Fire to Enter"}</span>
          {!lit && (
            <svg className="open-hand enter-hand" viewBox="0 0 48 48" aria-hidden>
              <g fill="#ffdcb5" stroke="#9c5a2e" strokeWidth="1.9" strokeLinejoin="round" strokeLinecap="round">
                <path d="M19 26 V8 a4 4 0 0 1 8 0 V20 a3.6 3.6 0 0 1 7 1 a3.4 3.4 0 0 1 6.4 1.4 V31 c0 8 -5 13 -12 13 h-3 c-5 0 -8 -3 -11 -8 l-5 -8.5 a3.3 3.3 0 0 1 5.6 -3.4 Z" />
                <path d="M27 20 V27 M34 21.5 V28" fill="none" />
              </g>
            </svg>
          )}
          <SparkBurst trigger={burst} />
        </button>
      </div>
    </div>
  );
}
