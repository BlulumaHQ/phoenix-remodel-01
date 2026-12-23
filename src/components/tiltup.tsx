import { useEffect, useRef, useState } from "react";
import { Mark } from "@/components/logo";

/**
 * Hero slide 1 background — "tilt-up".
 * Six concrete wall panels lie on the casting slab. Panels near the cursor tilt up toward standing;
 * a click sets a panel upright for good (braces appear, a small thud). When all six stand, the wall
 * reads as one facade with the client's mark cast into panel 4. On phones and when idle a crane
 * stands them one by one and lays them back down. Reduced motion: the wall simply stands.
 */
const N = 6;
const FLAT = 84; // degrees: lying on the slab

export function TiltUp({ onComplete }: { onComplete?: (done: boolean) => void }) {
  const host = useRef<HTMLDivElement>(null);
  const [stood, setStood] = useState<boolean[]>(() => Array(N).fill(false));
  const stoodRef = useRef(stood);
  stoodRef.current = stood;

  useEffect(() => {
    const el = host.current!;
    const hero = el.closest("section") ?? el;
    const panels = [...el.querySelectorAll<HTMLElement>(".tu-panel")];
    const braces = [...el.querySelectorAll<HTMLElement>(".tu-brace")];
    const shadows = [...el.querySelectorAll<HTMLElement>(".tu-shadow")];
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const ang = Array(N).fill(reduce ? 0 : FLAT).map((a, i) => (i < 3 ? 0 : a)); // first three already standing, so the art never opens empty
    const vel = Array(N).fill(0);
    const target = Array(N).fill(reduce ? 0 : FLAT);
    let px = -1; // cursor x in panel units, -1 = none
    let lastMove = 0;
    let craneStep = 3; let craneT = 0; let craneUp = true;
    const crane = Array(N).fill(false).map((_, i) => i < 3);

    const paint = () => {
      for (let i = 0; i < N; i++) {
        const a = ang[i];
        panels[i].style.transform = `rotateX(${a.toFixed(2)}deg)`;
        const up = Math.max(0, 1 - a / 22);
        braces[i].style.opacity = String(up);
        shadows[i].style.opacity = String(0.15 + 0.45 * (1 - a / FLAT));
        shadows[i].style.transform = `scaleY(${(0.15 + 0.85 * (1 - a / FLAT)).toFixed(3)})`;
      }
    };
    if (reduce) { paint(); return; }

    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = e.clientY - r.top;
      px = y > -r.height * 0.4 && y < r.height * 1.1 ? x * N - 0.5 : -1;
      lastMove = performance.now();
    };
    const leave = () => { px = -1; };
    if (fine) { hero.addEventListener("pointermove", move); hero.addEventListener("pointerleave", leave); }

    let raf = 0; let visible = true; let prev = performance.now();
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { prev = performance.now(); raf = requestAnimationFrame(tick); } }, { threshold: 0.05 });
    io.observe(el);

    function tick(now: number) {
      const dt = Math.min(0.05, (now - prev) / 1000); prev = now;
      const idle = !fine || now - lastMove > 4500 || px < 0;
      // crane: stands one panel every ~0.9 s, holds the finished wall, then lays them back down
      if (idle) {
        craneT += dt;
        if (craneUp && craneT > 0.9) { crane[craneStep] = true; craneStep++; craneT = 0; if (craneStep >= N) { craneUp = false; craneStep = N - 1; craneT = -2.6; } }
        else if (!craneUp && craneT > 0.35) { crane[craneStep] = false; craneStep--; craneT = 0; if (craneStep < 0) { craneUp = true; craneStep = 0; craneT = -0.8; } }
      }
      const s = stoodRef.current;
      for (let i = 0; i < N; i++) {
        let t = FLAT;
        if (s[i]) t = 0;
        else if (!idle) { const d = Math.abs(i - px); t = FLAT * (1 - Math.exp(-(d * d) / 0.9)); }
        else if (crane[i]) t = 0;
        target[i] = t;
        // spring: a little overshoot when a panel lands upright
        const k = 38, c = 9;
        vel[i] += (k * (target[i] - ang[i]) - c * vel[i]) * dt;
        ang[i] += vel[i] * dt;
        if (ang[i] < -3) { ang[i] = -3; vel[i] *= -0.3; }
        if (ang[i] > FLAT + 2) { ang[i] = FLAT + 2; vel[i] = 0; }
      }
      paint();
      if (visible) raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); io.disconnect(); hero.removeEventListener("pointermove", move); hero.removeEventListener("pointerleave", leave); };
  }, []);

  useEffect(() => { onComplete?.(stood.every(Boolean)); }, [stood, onComplete]);

  const toggle = (i: number) => setStood((s) => s.map((v, j) => (j === i ? !v : v)));

  return (
    <div ref={host} className="tu relative h-full w-full" aria-hidden="true">
      <div className="tu-slab absolute inset-x-[-6%] bottom-0 h-[24%]" />
      <div className="tu-row absolute inset-x-0 bottom-[14%] top-[6%] flex gap-[1.2%]">
        {Array.from({ length: N }, (_, i) => (
          <div key={i} className="relative h-full flex-1">
            <span className="tu-shadow absolute inset-x-[-4%] bottom-0 h-[42%] origin-bottom" />
            <button
              type="button"
              tabIndex={-1}
              onClick={() => toggle(i)}
              className={`tu-panel absolute inset-0 origin-bottom cursor-pointer ${stood[i] ? "is-set" : ""}`}
              style={{ transform: `rotateX(${FLAT}deg)` }}
            >
              <span className="tu-face absolute inset-0" />
              <span className="tu-lift absolute left-[22%] top-[7%]" />
              <span className="tu-lift absolute right-[22%] top-[7%]" />
              <span className="tu-ties absolute inset-x-[14%] bottom-[12%] top-[24%]" />
              {i === 3 && <Mark mono="cast" className="tu-cast absolute left-1/2 top-[30%] w-[54%] -translate-x-1/2" />}
              <span className="tu-no absolute bottom-[4%] left-[9%] font-display text-[clamp(12px,1.1vw,16px)] tracking-[.12em]">P-0{i + 1}</span>
            </button>
            <span className="tu-brace absolute bottom-0 right-[26%] h-[44%]" style={{ opacity: 0 }} />
          </div>
        ))}
      </div>
    </div>
  );
}
