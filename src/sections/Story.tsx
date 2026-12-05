import { useRef, useState } from "react";
import courtyard from "../assets/courtyard.webp";
import crowd1 from "../assets/crowd-1.webp";
import crowd2 from "../assets/crowd-2.webp";
import crowd3 from "../assets/crowd-3.webp";
import crowd4 from "../assets/crowd-4.webp";
import crowd5 from "../assets/crowd-5.webp";
import crowd6 from "../assets/crowd-6.webp";
import crowd7 from "../assets/crowd-7.webp";
import bornfireVideo from "../assets/bornfire.webm";
import baby from "../assets/baby.webp";
import dancerMan from "../assets/dancer-man.webp";
import dancerWoman from "../assets/dancer-woman.webp";
import { BuntingString, css, Embers, LoopVideo, Petals, Reveal, SparkBurst, Stars } from "../components/Decor";
import { Text3D } from "../components/Text3D";
import { playDholBeat, playFireWhoosh, playSoftPop } from "../utils/sound";

type CrowdMember = {
  id: string;
  src: string;
  alt: string;
  left: string;
  bottom: string;
  wU: number;
  depth: number;
  delay: string;
  dance: string;
};

const CROWD_MEMBERS: CrowdMember[] = [
  { id: "c1", src: crowd1, alt: "Woman in blue suit clapping and dancing", left: "-2%", bottom: "1%", wU: 19.5, depth: 2, delay: "0s", dance: "dance-clap" },
  { id: "c2", src: crowd2, alt: "Smiling man in yellow kurta celebrating", left: "11%", bottom: "6%", wU: 16.5, depth: 1, delay: "-0.47s", dance: "dance-sway" },
  { id: "c3", src: crowd3, alt: "Blue-turban man cheering beside woman in magenta suit", left: "17%", bottom: "0%", wU: 30, depth: 3, delay: "-0.91s", dance: "dance-jump" },
  { id: "c4", src: crowd4, alt: "Man in yellow turban cheering happily behind bonfire", left: "39%", bottom: "8%", wU: 21.5, depth: 1, delay: "-1.33s", dance: "dance-pump" },
  { id: "c5", src: crowd5, alt: "Green-turban man cheering beside woman in purple suit", left: "52%", bottom: "0%", wU: 27.5, depth: 3, delay: "-0.62s", dance: "dance-twirl" },
  { id: "c6", src: crowd6, alt: "Maroon-turban man pumping fist in celebration", left: "70%", bottom: "4%", wU: 20, depth: 2, delay: "-1.08s", dance: "dance-fist" },
  { id: "c7", src: crowd7, alt: "Green-turban man clapping along", left: "84%", bottom: "1%", wU: 18, depth: 2, delay: "-0.29s", dance: "dance-step" },
];

export function Story({ onNext }: { onNext: () => void }) {
  const [cheer, setCheer] = useState(0);
  const [crowdTap, setCrowdTap] = useState<Record<string, number>>({});
  const [fireSurge, setFireSurge] = useState(false);
  const [fireBurst, setFireBurst] = useState(0);
  const [dholTap, setDholTap] = useState(false);
  const [manBurst, setManBurst] = useState(0);
  const [womanTap, setWomanTap] = useState(0);
  const fireTimer = useRef(0);

  const onBabyTap = () => {
    playSoftPop();
    setCheer((c) => c + 1);
  };

  const onCrowdMemberTap = (id: string) => {
    playSoftPop();
    setCrowdTap((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
  };

  const onBonfireTap = () => {
    playFireWhoosh();
    setFireBurst((b) => b + 1);
    setFireSurge(true);
    window.clearTimeout(fireTimer.current);
    fireTimer.current = window.setTimeout(() => setFireSurge(false), 950);
  };

  const onManTap = () => {
    playDholBeat();
    setManBurst((b) => b + 1);
    setDholTap(false);
    requestAnimationFrame(() => setDholTap(true));
    window.setTimeout(() => setDholTap(false), 540);
  };

  const onWomanTap = () => {
    playSoftPop();
    setWomanTap((c) => c + 1);
  };

  return (
    <section data-sec className="sec sec-story" aria-label="Celebration story">
      <Stars count={20} seed={23} style={{ top: 0, height: "35%" }} />
      <Petals count={7} seed={39} style={{ top: "6%", height: "72%" }} />

      {/* 1. Empty courtyard background */}
      <img
        src={courtyard}
        alt="Evening Punjabi palace courtyard"
        className="abs plx fade-top story-dancers"
        style={css({ left: "-3%", width: "106%", bottom: "-1.5%", "--d": -6, "--s": -3, "--fade": "26%" })}
        draggable={false}
      />

      {/* 2. Individually separated & animated cheering guests behind the bonfire */}
      <div className="abs story-crowd-stage" aria-label="Celebrating family and friends">
        {CROWD_MEMBERS.map((m) => (
          <div
            key={m.id}
            className="abs plx crowd-member"
            style={css({
              left: m.left,
              bottom: m.bottom,
              width: `calc(${m.wU} * var(--u, 1cqw))`,
              "--d": m.depth,
              "--s": -2,
            })}
          >
            <button
              type="button"
              className={`dancer-btn crowd-cheer ${m.dance}`}
              style={css({ "--dl": m.delay })}
              onClick={() => onCrowdMemberTap(m.id)}
              aria-label={`Tap to cheer with ${m.alt}`}
              title="Tap to cheer"
            >
              <img src={m.src} alt={m.alt} decoding="async" draggable={false} />
              <SparkBurst trigger={crowdTap[m.id] ?? 0} />
            </button>
          </div>
        ))}
      </div>

      {/* 3. Live animated bonfire in front of the crowd */}
      <div
        className={`fire-glow story-glow ${fireSurge ? "fire-glow-surge" : ""}`}
        style={{ left: "10%", top: "66%", width: "80%", height: "25%" }}
      />
      <div className="abs plx story-bonfire" style={css({ left: "23%", top: "52%", width: "54%", "--d": 7, "--s": -1 })}>
        <button
          type="button"
          className={`bonfire-tap-btn ${fireSurge ? "bonfire-img-surge" : ""}`}
          onClick={onBonfireTap}
          aria-label="Tap Lohri bonfire to stoke the flames"
          title="Tap bonfire to stoke flames"
        >
          <LoopVideo src={bornfireVideo} className="story-bornfire-video" label="Crackling animated Lohri bonfire" />
          <SparkBurst trigger={fireBurst} />
        </button>
      </div>
      <Embers count={12} seed={9} className="story-embers" style={{ left: "30%", width: "40%", top: "58%", height: "22%", zIndex: 3 }} />

      {/* bunting fanning out from the top centre */}
      <svg
        viewBox="0 0 100 34"
        className="abs plx bunting-sway"
        style={css({ left: 0, top: 0, width: "100%", overflow: "visible", "--d": 10, "--s": -2 })}
        aria-hidden
      >
        <BuntingString p0={[-3, 22]} c={[21, 17.5]} p1={[50, 3]} n={7} size={6.8} offset={2} dim />
        <BuntingString p0={[103, 22]} c={[79, 17.5]} p1={[50, 3]} n={7} size={6.8} offset={5} dim />
        <BuntingString p0={[-3, 11]} c={[26, 9.5]} p1={[50, 0.5]} n={7} size={6.4} />
        <BuntingString p0={[103, 11]} c={[74, 9.5]} p1={[50, 0.5]} n={7} size={6.4} offset={3} />
      </svg>

      <div className="abs plx story-title" style={css({ left: 0, top: "11.2%", width: "100%", "--d": 14, "--s": 2 })}>
        <Reveal fx="pop">
          <div className="title-3d-tilt">
            <h2 style={{ margin: 0 }}>
              <Text3D
                id="story"
                className="title-glow"
                h={36}
                depth={2.1}
                lines={[
                  { text: "LO AA GAYI", len: 81, size: 18.6, y: 14.6 },
                  { text: "LOHRI VE", len: 80, size: 20, y: 31.6 },
                ]}
              />
            </h2>
          </div>
        </Reveal>
      </div>

      <div className="abs plx story-baby" style={css({ left: "9%", top: "24.5%", width: "82%", "--d": 20, "--s": 5 })}>
        <Reveal fx="pop" delay={100}>
          <button
            type="button"
            className={`baby-float baby-btn ${cheer > 0 ? "baby-cheer" : ""}`}
            onClick={onBabyTap}
            aria-label="Send blessings to Baby Virh"
          >
            <span className="baby-halo" aria-hidden />
            <img
              src={baby}
              alt="Baby Virh in an orange turban on a velvet cushion, with gifts, dhols and plates of Lohri sweets"
              draggable={false}
            />
            <SparkBurst trigger={cheer} />
          </button>
        </Reveal>
      </div>

      {/* 4. Separate animated 3D foreground bhangra dancers */}
      <div className="abs plx story-dancer story-dancer-left" style={css({ left: "-5%", top: "55%", width: "50cqw", "--d": 13, "--s": -1 })}>
        <button
          type="button"
          className="dancer-btn dancer-bhangra-l"
          onClick={onManTap}
          aria-label="Tap dhol dancer to beat the dhol"
          title="Tap to beat the dhol"
        >
          {dholTap && <span className="dhol-wave dancer-wave" aria-hidden />}
          <img src={dancerMan} alt="Punjabi man playing dhol and dancing bhangra" decoding="async" draggable={false} />
          <SparkBurst trigger={manBurst} />
        </button>
      </div>

      <div className="abs plx story-dancer story-dancer-right" style={css({ left: "56%", top: "56%", width: "48cqw", "--d": 15, "--s": -1 })}>
        <button
          type="button"
          className="dancer-btn dancer-bhangra-r"
          onClick={onWomanTap}
          aria-label="Tap bhangra dancer to cheer"
          title="Tap to dance & cheer"
        >
          <img src={dancerWoman} alt="Punjabi woman dancing bhangra in green suit and orange dupatta" decoding="async" draggable={false} />
          <SparkBurst trigger={womanTap} />
        </button>
      </div>

      <div
        className="abs"
        style={{
          left: 0,
          right: 0,
          bottom: 0,
          height: "24%",
          zIndex: 4,
          background: "linear-gradient(transparent, rgba(24,12,52,.78) 55%, rgba(20,10,46,.92))",
          pointerEvents: "none",
        }}
      />

      <div className="abs plx story-sub" style={css({ left: 0, right: 0, bottom: "6.5%", zIndex: 6, "--d": 9, "--s": 1 })}>
        <Reveal fx="rise" delay={150}>
          <p className="story-copy">
            Join us for a night of warmth,
            <br />
            blessings, and togetherness as
            <br />
            we celebrate the 1st Lohri of
            <br />
            our beloved son.
          </p>
        </Reveal>
      </div>
      <button type="button" className="hint" style={{ top: "95.9%", zIndex: 6 }} onClick={onNext}>
        Scroll for RSVP &amp; Details
      </button>
    </section>
  );
}
