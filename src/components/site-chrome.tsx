import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { PREVIEW_MODE } from "@/lib/site";
import { PREVIEW_OWNER } from "@/lib/preview";
import { AREAS, FACTS, NAV, SERVICES } from "@/lib/facts";
import { LOGO_ORANGE, WORD, WORD_SHADOW } from "@/lib/logo-paths";
import { FakeLink } from "@/components/fake-link";
import { Logo, Mark } from "@/components/logo";
import { Magnetic } from "@/components/parts/motion";

// Header logo (very wide lockup, 7:1 — 品味總管 §1): desktop width 272px, phone 172px; shrink-0.
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-night/95 text-bone backdrop-blur">
      <div className="wrap flex h-[68px] items-center justify-between gap-4 md:h-[84px]">
        <Link to="/" className="logo-link shrink-0 no-underline" aria-label="Phoenix Remodel home">
          <Logo className="w-[172px] md:w-[272px]" />
        </Link>
        <nav className="hidden items-center gap-9 lg:flex" aria-label="Main">
          {NAV.map((m) => (
            <FakeLink key={m.href} href={m.href} className="navlink font-display text-[24px] uppercase leading-none tracking-[.06em] no-underline">{m.label}</FakeLink>
          ))}
        </nav>
        <div className="flex items-center gap-2 md:gap-3">
          <a href={FACTS.phoneHref} className="btn btn-orange !min-h-[46px] !px-5 !text-[20px] max-md:hidden">{FACTS.phone}</a>
          <a href={FACTS.phoneHref} className="grid h-11 w-11 place-items-center border border-rule md:hidden" aria-label={`Call ${FACTS.phone}`}>
            <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" /></svg>
          </a>
          <button className="grid h-11 w-11 place-items-center lg:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            <span className="relative block h-4 w-6" aria-hidden="true">
              <span className={`absolute left-0 top-0 h-[2px] w-6 bg-bone transition-transform duration-300 ${open ? "translate-y-[7px] rotate-45" : ""}`} />
              <span className={`absolute left-0 top-[7px] h-[2px] w-4 bg-orange transition-opacity duration-200 ${open ? "opacity-0" : ""}`} />
              <span className={`absolute left-0 top-[14px] h-[2px] w-6 bg-bone transition-transform duration-300 ${open ? "-translate-y-[7px] -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </div>
      {open && (
        <nav className="wrap pb-6 lg:hidden" aria-label="Mobile">
          {NAV.map((m) => (
            <FakeLink key={m.href} href={m.href} className="block border-b border-rule py-3 font-display text-[40px] uppercase leading-tight no-underline">{m.label}</FakeLink>
          ))}
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#estimate" onClick={() => setOpen(false)} className="btn btn-orange">Free estimate</a>
            <a href={FACTS.phoneHref} className="btn btn-line">{FACTS.phone}</a>
          </div>
        </nav>
      )}
    </header>
  );
}

/**
 * Footer moment: the wall goes up. The client's own wordmark is cast across seven concrete panels.
 * They lie flat until the footer comes into view, then tilt up one by one; afterwards the panel
 * nearest the cursor leans back a little, as if the crane still has it.
 */
const CUTS = [90, 190, 287, 334, 410, 516, 631, 750]; // panel joints, in logo units (always between letters)
function StandingWall() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!;
    const ps = [...el.querySelectorAll<HTMLElement>(".fw-p")];
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.classList.add("is-up"); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("is-up"); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(el);
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!fine) return () => io.disconnect();
    const host = el.closest("footer")!;
    const move = (e: PointerEvent) => {
      if (!el.classList.contains("is-up")) return;
      ps.forEach((p) => {
        const b = p.getBoundingClientRect(); const d = Math.abs(e.clientX - (b.left + b.width / 2)) / b.width;
        p.style.setProperty("--lean", `${(Math.max(0, 1 - d) * 16).toFixed(1)}deg`);
      });
    };
    const leave = () => ps.forEach((p) => p.style.setProperty("--lean", "0deg"));
    host.addEventListener("pointermove", move); host.addEventListener("pointerleave", leave);
    return () => { io.disconnect(); host.removeEventListener("pointermove", move); host.removeEventListener("pointerleave", leave); };
  }, []);
  return (
    <div ref={box} className="fw flex items-end gap-[.6%]" role="img" aria-label="Phoenix Remodel">
      {CUTS.slice(0, -1).map((x0, i) => {
        const w = CUTS[i + 1] - x0;
        return (
          <div key={i} className="fw-p relative" style={{ flex: `${w} 1 0`, ["--i" as string]: i }}>
            <svg viewBox={`${x0} 2 ${w} 84`} preserveAspectRatio="xMidYMid meet" className="relative block h-auto w-full" aria-hidden="true">
              <path d={WORD} fill={LOGO_ORANGE} fillRule="evenodd" transform={`translate(${WORD_SHADOW.dx} ${WORD_SHADOW.dy})`} />
              <path d={WORD} fill="#3B3C3C" fillRule="evenodd" />
            </svg>
            <span className="tu-lift absolute left-[14%] top-[6%] !h-2 !w-2" aria-hidden="true" />
            <span className="tu-lift absolute right-[14%] top-[6%] !h-2 !w-2" aria-hidden="true" />
          </div>
        );
      })}
    </div>
  );
}

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden bg-night text-bone">
      <div className="seams pointer-events-none absolute inset-0" />
      <div className="wrap relative pt-16 md:pt-24">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <p className="font-display text-[52px] uppercase leading-[0.86] md:text-[84px]">The wall's up.<br /><span className="text-orange">Your turn.</span></p>
          <div className="flex flex-wrap gap-3">
            <Magnetic><a href="#estimate" className="btn btn-orange">Get a free estimate</a></Magnetic>
            <Magnetic><a href={FACTS.phoneHref} className="btn btn-line">{FACTS.phone}</a></Magnetic>
          </div>
        </div>
        <div className="fw-stage mt-10 md:mt-14"><StandingWall /></div>
        <div className="fw-slab h-3 md:h-4" aria-hidden="true" />
        <div className="mt-12 grid gap-10 md:mt-16 md:grid-cols-[1.3fr_1fr_1fr]">
          <div className="text-[16px] leading-[1.7]">
            <div className="flex items-center gap-4">
              <Mark className="h-14 w-auto shrink-0" />
              <p className="font-display text-[26px] uppercase leading-none">{FACTS.tagline}</p>
            </div>
            <p className="mt-4 max-w-[40ch] text-dim">Fully bonded, licensed and insured. KB2 licensed for build-outs up to $6 million. Locally owned and operated.</p>
          </div>
          <div className="text-[16px] leading-[1.75]">
            <p className="kicker mb-3 text-dim">Services</p>
            {SERVICES.map((s) => <FakeLink key={s.slug} href={s.href} className="block py-0.5 no-underline hover:text-orange">{s.title}</FakeLink>)}
          </div>
          <div className="text-[16px] leading-[1.75]">
            <p className="kicker mb-3 text-dim">Office</p>
            <a href={FACTS.phoneHref} className="block font-display text-[34px] leading-none no-underline hover:text-orange">{FACTS.phone}</a>
            <a href={`mailto:${FACTS.email}`} className="mt-2 block no-underline hover:text-orange">{FACTS.email}</a>
            <a href={FACTS.maps} target="_blank" rel="noopener" className="block text-dim no-underline hover:text-bone">{FACTS.street}<br />{FACTS.city}</a>
            <p className="mt-2 text-dim">Serving {AREAS.length} cities across Arizona</p>
          </div>
        </div>
      </div>
      <div className="relative mt-14 border-t border-rule">
        <div className="wrap flex flex-col gap-1.5 py-5 text-[14px] text-dim md:flex-row md:flex-wrap md:justify-between">
          <span>© {year} {FACTS.name}. All rights reserved.</span>
          <span>Design concept for portfolio purposes only. Not the official website of Phoenix Remodel.</span>
          <span>Concept design by <a href={PREVIEW_OWNER.url} className="no-underline hover:text-orange">{PREVIEW_OWNER.name}</a></span>
          {PREVIEW_MODE && <span className="w-full">Design preview. All images and design © {PREVIEW_OWNER.name} until purchase.</span>}
        </div>
      </div>
    </footer>
  );
}

/** Loader: one concrete panel with the mark cast in it tilts up off the slab, then the night lifts away. */
export function Loader() {
  return (
    <div className="ld-sheet" aria-hidden="true">
      <div className="ld-stage">
        <div className="ld-panel">
          <Mark mono="cast" className="ld-cast" />
          <span className="tu-lift absolute left-[22%] top-[8%]" />
          <span className="tu-lift absolute right-[22%] top-[8%]" />
        </div>
        <div className="ld-slab" />
      </div>
    </div>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </>
  );
}
