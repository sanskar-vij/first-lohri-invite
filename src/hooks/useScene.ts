import { useEffect, type RefObject } from "react";

const clamp = (v: number, lo = -1, hi = 1) => Math.max(lo, Math.min(hi, v));

/**
 * Drives section scroll state:
 *  - keeps --mx / --my fixed at 0 (no cursor/pointer screen shifting)
 *  - drives --sp on every [data-sec] section from scroll position
 *  - reports which section is currently active
 */
export function useScene(
  rootRef: RefObject<HTMLElement | null>,
  scrollerRef: RefObject<HTMLElement | null>,
  onActive: (index: number) => void,
  mode: "phone" | "showcase" = "phone",
  refreshKey: unknown = 0,
) {
  useEffect(() => {
    const root = rootRef.current;
    const sc = scrollerRef.current;
    if (!root) return;

    root.style.setProperty("--mx", "0");
    root.style.setProperty("--my", "0");

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const secs = Array.from(root.querySelectorAll<HTMLElement>("[data-sec]"));
    const lastSp = secs.map(() => Number.NaN);
    let vh = sc?.clientHeight || 0;
    let tops = secs.map((s) => s.offsetTop);
    let heights = secs.map((s) => s.offsetHeight);

    if (mode === "showcase") {
      secs.forEach((s) => s.style.setProperty("--sp", "0"));
      return;
    }

    let raf = 0;
    let lastActive = -1;
    let activeTimer = 0;

    const measure = () => {
      if (!sc) return;
      vh = sc.clientHeight;
      tops = secs.map((s) => s.offsetTop);
      heights = secs.map((s) => s.offsetHeight);
    };

    const syncScroll = () => {
      raf = 0;
      if (!sc) return;
      if (!vh) measure();
      const st = sc.scrollTop;
      let best = 0;
      for (let i = 0; i < secs.length; i++) {
        const s = secs[i];
        const top = tops[i] - st;
        if (top <= vh * 0.5) best = i;
        if (reduce) continue;
        const sp = clamp((top + heights[i] / 2 - vh / 2) / vh, -1.6, 1.6);
        if (!(Math.abs(sp - lastSp[i]) < 0.004)) {
          lastSp[i] = sp;
          s.style.setProperty("--sp", sp.toFixed(3));
        }
      }
      if (best !== lastActive) {
        lastActive = best;
        for (let i = 0; i < secs.length; i++) {
          secs[i].dataset.vis = Math.abs(i - best) <= 1 ? "on" : "off";
        }
        window.clearTimeout(activeTimer);
        activeTimer = window.setTimeout(() => onActive(best), 120);
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(syncScroll);
    };

    const onResize = () => {
      measure();
      onScroll();
    };

    measure();
    syncScroll();
    sc?.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.clearTimeout(activeTimer);
      sc?.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [rootRef, scrollerRef, onActive, mode, refreshKey]);
}

/** iOS needs a user gesture before it will deliver tilt events. */
export async function requestTilt() {
  const D = (window as unknown as { DeviceOrientationEvent?: { requestPermission?: () => Promise<string> } })
    .DeviceOrientationEvent;
  if (D && typeof D.requestPermission === "function") {
    try {
      await D.requestPermission();
    } catch {
      /* tilt simply stays off */
    }
  }
}

let cancelScroll: (() => void) | null = null;

/** Eased scroll that yields immediately if the user scrolls themselves. */
export function scrollToY(el: HTMLElement, to: number, duration = 1300) {
  cancelScroll?.();
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    el.scrollTop = to;
    return;
  }
  const from = el.scrollTop;
  const start = performance.now();
  const prevSnap = el.style.scrollSnapType;
  el.style.scrollSnapType = "none";
  let raf = 0;
  let done = false;
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const stop = () => {
    if (done) return;
    done = true;
    cancelAnimationFrame(raf);
    el.style.scrollSnapType = prevSnap;
    el.removeEventListener("wheel", stop);
    el.removeEventListener("touchstart", stop);
    cancelScroll = null;
  };
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / duration);
    el.scrollTop = from + (to - from) * ease(t);
    if (t < 1) raf = requestAnimationFrame(step);
    else stop();
  };
  el.addEventListener("wheel", stop, { passive: true });
  el.addEventListener("touchstart", stop, { passive: true });
  cancelScroll = stop;
  raf = requestAnimationFrame(step);
}
