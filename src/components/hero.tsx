import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { TiltUp } from "@/components/tiltup";
import { FakeLink } from "@/components/fake-link";
import { Magnetic } from "@/components/parts/motion";
import { FACTS, PHOTOS } from "@/lib/facts";

// Hero 工廠 v2 — L01 words left / art right (phones: art on top, words below) · B custom "tilt-up"
// (six concrete wall panels on the casting slab; the cursor stands them up, a click sets one for good,
// idle/phones: a crane raises them one by one; the client's mark is cast into panel 4)
// · R custom panel tilt (photo stands up in six strips) / pour (fills from the slab up) / brace (diagonal wipe)
// · T custom stamp letters / lines rise / words un-blur · C custom panel tabs P-01..P-04 that stand up as the slide runs.
// Heights (品味總管 §1): phone max(640, min(720, 100svh−header−28)) because art and words stack;
// tablet min(72svh, 680); laptop/desktop max(520, min(80svh, 750, 100svh−header−100)).
const HERO_H =
  "h-[max(640px,min(720px,calc(100svh-96px)))] md:h-[min(72svh,680px)] lg:h-[max(520px,min(80svh,750px,calc(100svh-184px)))]";

type Reveal = "none" | "tilt" | "pour" | "brace";
type Fx = "stamp" | "rise" | "unblur";
type Slide = { key: string; img?: string; alt?: string; pos?: string; reveal: Reveal; fx: Fx; kicker: string; title: string[]; body: string; ctas: ReactNode };

const SLIDES: Slide[] = [
  {
    key: "slab", reveal: "none", fx: "stamp",
    kicker: "Commercial general contractor · Phoenix, AZ",
    title: ["Built right,", "from the slab up."],
    body: `Commercial remodels, tenant improvements and ground-up construction across the Phoenix Metro. ${FACTS.years}+ years, fully bonded, licensed and insured.`,
    ctas: (
      <>
        <Magnetic><a href="#estimate" className="btn btn-orange">Get a free estimate</a></Magnetic>
        <Magnetic><a href={FACTS.phoneHref} className="btn btn-line">{FACTS.phone}</a></Magnetic>
      </>
    ),
  },
  {
    key: "frame", img: PHOTOS.frame.src, alt: PHOTOS.frame.alt, pos: "50% 45%", reveal: "tilt", fx: "rise",
    kicker: "New construction",
    title: ["Ground up,", "start to finish."],
    body: "Office buildings, strip malls, restaurants and custom builds, from design and permits through final completion.",
    ctas: (
      <>
        <FakeLink href="/new-construction" className="btn btn-orange">New construction</FakeLink>
        <a href="#estimate" className="btn btn-line">Get an estimate</a>
      </>
    ),
  },
  {
    key: "buildout", img: PHOTOS.buildout.src, alt: PHOTOS.buildout.alt, pos: "40% 50%", reveal: "pour", fx: "unblur",
    kicker: "Tenant improvements · KB2 licensed",
    title: ["Build-outs up to", "$6 million."],
    body: "Office remodeling, flooring, plumbing, electrical and finishes, managed by one licensed general contractor.",
    ctas: (
      <>
        <FakeLink href="/commercial-remodel" className="btn btn-orange">Commercial remodels</FakeLink>
        <a href="#estimate" className="btn btn-line">Get an estimate</a>
      </>
    ),
  },
  {
    key: "landscape", img: PHOTOS.landscape.src, alt: PHOTOS.landscape.alt, pos: "50% 60%", reveal: "brace", fx: "stamp",
    kicker: "Landscape · painting · fencing",
    title: ["Finished", "to the curb."],
    body: "Desert landscaping, block and retaining walls, painting and fencing, so the outside matches the build.",
    ctas: (
      <>
        <FakeLink href="/commercial-and-residential-landscaping" className="btn btn-orange">Landscape design</FakeLink>
        <a href="#trades" className="btn btn-line">All six trades</a>
      </>
    ),
  },
];

const DUR = 7500;
const STRIPS = 6;

function Title({ lines, fx, main }: { lines: string[]; fx: Fx; main: boolean }) {
  const Tag = main ? "h1" : "h2";
  let n = 0;
  return (
    <Tag className={`hx hx-${fx} text-[clamp(52px,7.4vw,112px)] leading-[0.86] md:leading-[0.84]`}>
      {lines.map((l, li) => (
        <span key={li} className={`block ${li === lines.length - 1 ? "text-orange" : ""} ${fx === "rise" ? "overflow-hidden pb-[.06em]" : ""}`}>
          {fx === "rise" ? (
            <span className="hx-p inline-block" style={{ ["--i" as string]: li }}>{l}</span>
          ) : fx === "unblur" ? (
            l.split(" ").map((w, wi) => <span key={wi} className="hx-p inline-block pr-[.22em]" style={{ ["--i" as string]: n++ }}>{w}</span>)
          ) : (
            l.split(" ").map((w, wi) => (
              <span key={wi} className="inline-block whitespace-nowrap pr-[.2em]">
                {w.split("").map((c, ci) => <span key={ci} className="hx-p inline-block" style={{ ["--i" as string]: n++ }}>{c}</span>)}
              </span>
            ))
          )}
        </span>
      ))}
    </Tag>
  );
}

export function Hero() {
  const [cur, setCur] = useState(0);
  const [paused, setPaused] = useState(false);
  const [wall, setWall] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const reduce = useRef(false);

  const go = useCallback((n: number) => setCur((n + SLIDES.length) % SLIDES.length), []);
  useEffect(() => { reduce.current = matchMedia("(prefers-reduced-motion: reduce)").matches; if (reduce.current) setPaused(true); }, []);
  useEffect(() => {
    window.clearTimeout(timer.current);
    if (paused) return;
    timer.current = window.setTimeout(() => go(cur + 1), cur === 0 ? DUR + 2500 : DUR);
    return () => window.clearTimeout(timer.current);
  }, [cur, paused, go]);

  return (
    <section
      className={`hero relative isolate overflow-hidden bg-night text-bone ${HERO_H}`}
      aria-roledescription="carousel"
      aria-label="Phoenix Remodel"
      onFocusCapture={() => setPaused(true)}
    >
      <div className="seams pointer-events-none absolute inset-0 opacity-70" />
      {SLIDES.map((s, i) => {
        const on = i === cur;
        return (
          <div key={s.key} className={`slide absolute inset-0 ${on ? "is-on" : ""}`} aria-hidden={!on} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${SLIDES.length}`}>
            {s.img ? (
              <div className={`rv rv-${s.reveal} absolute inset-0`}>
                {s.reveal === "tilt" ? (
                  <div className="absolute inset-0 flex" style={{ perspective: 1400 }}>
                    {Array.from({ length: STRIPS }, (_, k) => (
                      <div key={k} className="rv-strip relative h-full flex-1 overflow-hidden" style={{ ["--k" as string]: k }}>
                        <img src={s.img} alt={k === 0 ? s.alt : ""} className="absolute top-0 h-full max-w-none object-cover" style={{ width: `${STRIPS * 100}%`, left: `${-k * 100}%`, objectPosition: s.pos }} loading={i === 1 ? "eager" : "lazy"} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <img src={s.img} alt={s.alt} className="rv-img absolute inset-0 h-full w-full object-cover" style={{ objectPosition: s.pos }} loading="lazy" />
                )}
                <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(20,21,21,.92)_0%,rgba(20,21,21,.72)_38%,rgba(20,21,21,.15)_75%)] max-md:bg-[linear-gradient(0deg,rgba(20,21,21,.96)_0%,rgba(20,21,21,.86)_56%,rgba(20,21,21,.35)_88%)]" />
              </div>
            ) : (
              <div className="absolute inset-0">
                <div className="absolute right-[3%] top-[2%] h-[27%] w-[94%] md:bottom-[9%] md:left-auto md:top-[10%] md:h-auto md:w-[56%] lg:right-[4%] lg:w-[54%]">
                  {on || i === 0 ? <TiltUp onComplete={setWall} /> : null}
                </div>
                <p className={`tu-hint absolute right-[4%] top-[5%] hidden text-[14px] text-dim md:block ${wall ? "is-wall" : ""}`}>
                  {wall ? "Wall's up. That's the job." : "Move across the slab to stand the panels up · click to set one"}
                </p>
              </div>
            )}
            <div className="wrap relative flex h-full flex-col justify-end pb-[84px] md:justify-center md:pb-[70px] lg:pb-[40px]">
              <div className={`hcopy max-w-[620px] ${s.img ? "" : "md:max-w-[44%]"}`}>
                <p className="hin kicker text-orange" style={{ ["--i" as string]: 0 }}>{s.kicker}</p>
                <div className="mt-3 md:mt-4"><Title lines={s.title} fx={s.fx} main={i === 0} /></div>
                <p className="hin mt-4 max-w-[46ch] text-[17px] leading-[1.55] text-bone/90 md:mt-5 md:text-[18px]" style={{ ["--i" as string]: 2 }}>{s.body}</p>
                <div className="hin hero-ctas mt-6 flex flex-wrap gap-3 md:mt-7" style={{ ["--i" as string]: 3 }}>{s.ctas}</div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Controls: panel tabs that stand up as the slide runs */}
      <div className="wrap pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-end justify-between pb-5 md:pb-6">
        <div className="pointer-events-auto flex items-end gap-1.5" role="tablist" aria-label="Choose slide">
          {SLIDES.map((s, i) => (
            <button key={s.key} role="tab" aria-selected={i === cur} aria-label={`Slide ${i + 1}: ${s.kicker}`} onClick={() => { go(i); setPaused(true); }} className={`ptab group relative grid h-11 w-11 place-items-end justify-center ${i === cur ? "is-on" : ""}`}>
              <span className="ptab-slab block h-[30px] w-[26px] origin-bottom" style={{ animationDuration: `${i === 0 ? DUR + 2500 : DUR}ms`, animationPlayState: paused ? "paused" : "running" }} key={i === cur ? `on-${cur}` : "off"} />
              <span className="absolute bottom-1 font-display text-[12px] leading-none text-bone/90">0{i + 1}</span>
            </button>
          ))}
        </div>
        <div className="pointer-events-auto flex gap-1.5">
          <button className="sqbtn" onClick={() => { go(cur - 1); setPaused(true); }} aria-label="Previous slide"><span aria-hidden="true">←</span></button>
          <button className="sqbtn" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Play slides" : "Pause slides"}><span aria-hidden="true" className="text-[13px]">{paused ? "▶" : "❚❚"}</span></button>
          <button className="sqbtn" onClick={() => { go(cur + 1); setPaused(true); }} aria-label="Next slide"><span aria-hidden="true">→</span></button>
        </div>
      </div>
    </section>
  );
}
