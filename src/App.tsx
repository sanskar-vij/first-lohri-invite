import { useCallback, useEffect, useRef, useState } from "react";
import { requestTilt, scrollToY, useScene } from "./hooks/useScene";
import { Intro } from "./sections/Intro";
import { Story } from "./sections/Story";
import { Details, LOHRI_CALENDAR_URL, VENUE_MAP_URL } from "./sections/Details";
import { Closing } from "./sections/Closing";
import { EnterGate } from "./components/EnterGate";
import { DEFAULT_RSVP, type Attend, type Rsvp } from "./types";
import { pauseAudioForHiddenTab, setSoundEnabled, startBackgroundSong, stopBackgroundSong, subscribeSongState } from "./utils/sound";
import { Stars } from "./components/Decor";
import terraceBg from "./assets/terrace.webp";
import courtyardBg from "./assets/courtyard.webp";
import gardenBg from "./assets/garden.webp";
import nightBg from "./assets/night.webp";

const PAGE_BACKDROPS = [terraceBg, courtyardBg, gardenBg, nightBg];

const STORAGE_KEY = "lohri-rsvp-v1";

const SECTIONS = [
  "Section 01 - Intro Page",
  "Section 02 - Celebration Story",
  "Section 03 - Event Details",
  "Section 04 - RSVP & Closing",
];

function loadRsvp(): Rsvp {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...DEFAULT_RSVP, ...JSON.parse(raw) };
  } catch {
    /* ignore unreadable storage */
  }
  return DEFAULT_RSVP;
}

export default function App() {
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [entered, setEntered] = useState(false);
  const [gateMounted, setGateMounted] = useState(true);
  const [opened, setOpened] = useState(false);
  const [sound, setSound] = useState(true);
  const [songPlaying, setSongPlaying] = useState(false);
  const [rsvp, setRsvp] = useState<Rsvp>(loadRsvp);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const toastTimer = useRef(0);

  const onActive = useCallback((i: number) => setActive(i), []);
  useScene(rootRef, scrollerRef, onActive, "phone", opened);

  useEffect(() => {
    setSoundEnabled(sound);
  }, [sound]);

  useEffect(() => subscribeSongState(setSongPlaying), []);

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.hidden) {
        pauseAudioForHiddenTab();
      }
    };
    const onPageExit = () => {
      stopBackgroundSong();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pagehide", onPageExit);
    window.addEventListener("beforeunload", onPageExit);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pagehide", onPageExit);
      window.removeEventListener("beforeunload", onPageExit);
      stopBackgroundSong();
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rsvp));
    } catch {
      /* storage unavailable – state still works for this visit */
    }
  }, [rsvp]);

  const say = useCallback((text: string) => {
    window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), text });
    toastTimer.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  const onEnterGate = useCallback(() => {
    void requestTilt();
    startBackgroundSong();
    setEntered(true);
    setOpened(true);
    window.setTimeout(() => setGateMounted(false), 3950);
  }, []);

  const goTo = useCallback(
    (index: number, duration = 1300) => {
      if (!entered) {
        onEnterGate();
      }
      if (index > 0 && !opened) {
        setOpened(true);
        startBackgroundSong();
        window.setTimeout(() => {
          const sc = scrollerRef.current;
          const target = sc?.querySelectorAll<HTMLElement>("[data-sec]")[index];
          if (sc && target) scrollToY(sc, target.offsetTop, duration);
        }, 60);
        return;
      }
      const sc = scrollerRef.current;
      const target = sc?.querySelectorAll<HTMLElement>("[data-sec]")[index];
      if (sc && target) scrollToY(sc, target.offsetTop, duration);
    },
    [opened, entered, onEnterGate],
  );

  const partySize = (r: Rsvp) => 1 + (r.plusOne ? 1 : 0) + r.extra;

  const onOpen = () => {
    void requestTilt();
    startBackgroundSong();
    setOpened(true);
    window.setTimeout(() => {
      const sc = scrollerRef.current;
      const target = sc?.querySelectorAll<HTMLElement>("[data-sec]")[1];
      if (sc && target) scrollToY(sc, target.offsetTop, 1250);
    }, 820);
  };

  const onAttend = (attend: Attend) => setRsvp((r) => ({ ...r, attend, sent: false }));

  const onSubmit = () => {
    if (!rsvp.attend) {
      say("Pick Yes, No or Maybe first");
      return false;
    }
    setRsvp((r) => ({ ...r, sent: true }));
    if (rsvp.attend === "No") {
      say("RSVP saved on this device · We'll miss you!");
    } else {
      say(`RSVP saved on this device · ${rsvp.attend} (Party of ${partySize(rsvp)})`);
    }
    return true;
  };

  const updateGuests = (patch: Partial<Rsvp>) => {
    const next = { ...rsvp, ...patch };
    setRsvp(next);
    const n = partySize(next);
    say(`Party of ${n} · saved on this device`);
  };

  return (
    <div className="stage">
      <div className="stage-bg" aria-hidden>
        <img src={PAGE_BACKDROPS[active] ?? terraceBg} alt="" className="stage-bg-img" draggable={false} />
        <div className="stage-bg-vignette" />
        <Stars count={10} seed={83} style={{ top: 0, height: "62%" }} />
      </div>

      <div className="stage-controls music-dock" role="region" aria-label="Music control">
        <button
          type="button"
          className={`ctrl-btn ctrl-music ${sound ? "on" : ""}`}
          aria-pressed={sound && songPlaying}
          onClick={() => {
            if (!sound) {
              setSound(true);
              setSoundEnabled(true);
              startBackgroundSong();
            } else if (!songPlaying) {
              startBackgroundSong();
            } else {
              setSound(false);
            }
          }}
          title={sound ? (songPlaying ? "Pause Lohri Da Geet" : "Play Lohri Da Geet") : "Unmute & play Lohri Da Geet"}
        >
          {sound && songPlaying ? (
            <span className="eq-wrap">
              <span className="eq-bars" aria-hidden>
                <i />
                <i />
                <i />
              </span>
              <span className="ctrl-label">Lohri Song</span>
            </span>
          ) : sound ? (
            <>
              <span aria-hidden>♪</span>
              <span className="ctrl-label"> Play Song</span>
            </>
          ) : (
            <>
              <span aria-hidden>♪</span>
              <span className="ctrl-label"> Muted</span>
            </>
          )}
        </button>
      </div>

      <nav className="side side-left" aria-label="Sections">
        {SECTIONS.map((label, i) => (
          <button
            key={label}
            type="button"
            className="side-item"
            aria-current={active === i}
            onClick={() => goTo(i, 1100)}
          >
            {label}
          </button>
        ))}
      </nav>

      <main className="phone" ref={rootRef}>
        <div className={`scroller ${opened ? "scroller-open" : "scroller-locked"}`} ref={scrollerRef}>
          <Intro onOpen={onOpen} onNext={() => goTo(1)} />
          {opened && (
            <div className="celebration-pages">
              <Story onNext={() => goTo(2)} />
              <Details onNext={() => goTo(3)} />
              <Closing rsvp={rsvp} onAttend={onAttend} onSubmit={onSubmit} update={updateGuests} />
            </div>
          )}
        </div>
        {gateMounted && <EnterGate onEnter={onEnterGate} />}
        {toast && (
          <div key={toast.id} className="toast" role="status">
            {toast.text}
          </div>
        )}
      </main>

      <aside className="side side-right">
        <p className="side-note">
          <b>Virh’s 1st Lohri</b>
          <a href={LOHRI_CALENDAR_URL} target="_blank" rel="noopener noreferrer" className="side-map-link">
            13th January · 6:30 PM onwards ↗
          </a>
          <br />
          <a href={VENUE_MAP_URL} target="_blank" rel="noopener noreferrer" className="side-map-link">
            Grand Courtyard &amp; Gardens, Amritsar ↗
          </a>
        </p>
        <p className="side-note">
          Scroll inside the invite. Tap the bonfire, prasad thali, dhol &amp; dancers to celebrate.
        </p>
      </aside>
    </div>
  );
}
