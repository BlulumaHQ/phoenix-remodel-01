import { useEffect, useRef, useState, type FormEvent } from "react";
import { Hero } from "@/components/hero";
import { FakeLink } from "@/components/fake-link";
import { Hammer, Mark, markDataUri } from "@/components/logo";
import { Magnetic, Tilt } from "@/components/parts/motion";
import { AREAS, FACTS, ONE_ROOF, PHOTOS, SERVICES, WHY } from "@/lib/facts";
import { useContact } from "@/lib/use-contact";

/** Adds .is-in once the element scrolls into view (panels tilt up, numbers roll). */
function useInView<T extends HTMLElement>(threshold = 0.25) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.classList.add("is-in"); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("is-in"); io.disconnect(); } }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return ref;
}

function Count({ to, prefix = "", suffix = "" }: { to: number; prefix?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [v, setV] = useState(to);
  useEffect(() => {
    const el = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setV(0);
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (t: number) => { const k = Math.min(1, (t - t0) / 1300); setV(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, [to]);
  return <span ref={ref} className="tabular-nums">{prefix}{v}{suffix}</span>;
}

/* 1 · Cast plaques: the four credentials, pressed into concrete */
function Plaques() {
  const ref = useInView<HTMLDivElement>(0.3);
  const items = [
    { big: <Count to={FACTS.years} suffix="+" />, l: "Years of construction and remodeling experience" },
    { big: <>KB2</>, l: "Arizona licensing for build-outs and remodels" },
    { big: <Count to={FACTS.kb2} prefix="$" suffix="M" />, l: "Build-outs and remodels covered by the KB2 license" },
    { big: <>B·L·I</>, l: "Fully bonded, licensed and insured. Locally owned." },
  ];
  return (
    <section className="concrete relative overflow-hidden text-ink">
      <div className="pointer-events-none absolute inset-0" style={{ backgroundImage: markDataUri("#1A1B1B", 0.06), backgroundSize: "86px 76px", backgroundRepeat: "space" }} />
      <div className="seams-ink pointer-events-none absolute inset-0" />
      <div ref={ref} className="wrap relative grid grid-cols-2 gap-3 py-10 md:gap-5 md:py-14 lg:grid-cols-4">
        {items.map((it, i) => (
          <div key={i} className="plaque" style={{ ["--i" as string]: i }}>
            <span className="tu-lift absolute left-4 top-4 !h-2.5 !w-2.5" aria-hidden="true" />
            <span className="tu-lift absolute right-4 top-4 !h-2.5 !w-2.5" aria-hidden="true" />
            <p className="cast font-display text-[64px] font-semibold uppercase leading-none md:text-[88px]">{it.big}</p>
            <p className="mt-2 max-w-[24ch] text-[16px] leading-snug text-grey">{it.l}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* 2 · Six trades as six wall panels that tilt up as you scroll */
function Trades() {
  const ref = useInView<HTMLDivElement>(0.12);
  return (
    <section id="trades" className="relative bg-night py-20 text-bone md:py-28">
      <div className="seams pointer-events-none absolute inset-0" />
      <div className="wrap relative">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr] lg:items-end">
          <div>
            <p className="kicker text-orange">Six trades · one general contractor</p>
            <h2 className="mt-3 text-[56px] leading-[0.88] md:text-[96px]">One crew<br />for the <span className="whitespace-nowrap text-orange">whole job.</span></h2>
          </div>
          <p className="max-w-[48ch] text-[18px] text-dim lg:justify-self-end">From the first wall to the last coat of paint and the fence at the curb, every trade runs through one licensed contractor and one phone number.</p>
        </div>
        <div ref={ref} className="trades mt-12 grid gap-4 sm:grid-cols-2 md:mt-16 lg:grid-cols-3 lg:gap-5">
          {SERVICES.map((s, i) => (
            <div key={s.slug} className="trade-wrap" style={{ ["--i" as string]: i }}>
              <Tilt max={5}>
                <FakeLink href={s.href} className="trade group block no-underline">
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <img src={s.img} alt={s.alt} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                    <span className="absolute left-3 top-3 bg-night/85 px-2 py-0.5 font-display text-[15px] tracking-[.14em] text-bone">P-{String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <div className="p-6 md:p-7">
                    <h3 className="text-[40px] leading-none md:text-[44px]">{s.title}</h3>
                    <p className="mt-3 text-[16px] leading-[1.55] text-dim">{s.short}</p>
                    <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[15px] text-bone/90">
                      {s.items.slice(0, 4).map((it) => (
                        <li key={it} className="flex items-start gap-2"><Hammer color="#DA752E" className="mt-[5px] h-[13px] w-[15px] shrink-0" />{it}</li>
                      ))}
                    </ul>
                    <span className="mt-5 inline-flex items-center gap-2 text-[16px] font-semibold text-orange">{s.title} <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span></span>
                  </div>
                </FakeLink>
              </Tilt>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* 3 · Under one roof: design → plans → permits → materials → build, on a brace line */
function OneRoof() {
  const ref = useInView<HTMLDivElement>(0.3);
  return (
    <section className="concrete slant-top relative overflow-hidden text-ink">
      <div className="seams-ink pointer-events-none absolute inset-0" />
      <div className="wrap relative grid gap-12 py-20 md:py-28 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
        <div>
          <p className="kicker text-orange-d">Under one roof</p>
          <h2 className="mt-3 text-[54px] leading-[0.88] md:text-[88px]">Design to keys,<br /><span className="text-orange-d">one contract.</span></h2>
          <p className="mt-6 max-w-[48ch] text-[18px] text-grey">Designs, plans, permits and material selections are handled in-house, so you are not managing five companies to get one building finished.</p>
          <ul className="mt-8 border-t-2 border-ink/80">
            {WHY.map((w, i) => (
              <li key={w} className="flex gap-4 border-b border-ink/15 py-3.5 text-[17px] leading-snug">
                <span className="font-display text-[26px] leading-none text-orange-d">{String(i + 1).padStart(2, "0")}</span>{w}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-8">
          <div ref={ref} className="steps relative">
            <span className="steps-line absolute" aria-hidden="true" />
            <ol className="relative grid gap-5 md:grid-cols-5 md:gap-2">
              {ONE_ROOF.map((s, i) => (
                <li key={s} className="step flex items-center gap-4 md:flex-col md:items-start md:gap-3" style={{ ["--i" as string]: i }}>
                  <span className="insert grid h-14 w-14 shrink-0 place-items-center font-display text-[24px] text-bone">{i + 1}</span>
                  <span className="font-display text-[32px] uppercase leading-none md:text-[26px] xl:text-[30px]">{s}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="pphoto relative min-h-[300px] flex-1 overflow-hidden md:min-h-[380px]">
            <img data-par src={PHOTOS.site.src} alt={PHOTOS.site.alt} loading="lazy" className="absolute inset-x-0 -top-[12%] h-[124%] w-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-night/90 to-transparent p-6 pt-16 text-bone">
              <p className="font-display text-[30px] uppercase leading-none">One call: <a href={FACTS.phoneHref} className="text-orange no-underline hover:underline">{FACTS.phone}</a></p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* 4 · Where we build: 18 cities stencilled on the wall, giant mark behind */
function Areas() {
  const mark = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = mark.current!; const host = el.parentElement!;
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const m = (e: PointerEvent) => { const b = host.getBoundingClientRect(); tx = ((e.clientX - b.left) / b.width - 0.5) * 60; ty = ((e.clientY - b.top) / b.height - 0.5) * 40; if (!raf) raf = requestAnimationFrame(loop); };
    const loop = () => { x += (tx - x) * 0.08; y += (ty - y) * 0.08; el.style.transform = `translate(${x}px,${y}px) rotate(${x * 0.06}deg)`; raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(loop) : 0; };
    host.addEventListener("pointermove", m);
    return () => { host.removeEventListener("pointermove", m); cancelAnimationFrame(raf); };
  }, []);
  return (
    <section className="relative overflow-hidden bg-slab py-20 text-bone md:py-28">
      <div ref={mark} className="pointer-events-none absolute -right-[12%] top-[6%] w-[62%] max-w-[760px] opacity-[.07] max-md:-right-[30%] max-md:w-[110%]" aria-hidden="true"><Mark mono="#ECEAE6" className="h-auto w-full" /></div>
      <div className="seams pointer-events-none absolute inset-0" />
      <div className="wrap relative">
        <p className="kicker text-orange">Where we build</p>
        <h2 className="mt-3 max-w-[14ch] text-[56px] leading-[0.88] md:text-[96px]">Phoenix Metro <span className="text-orange">and beyond.</span></h2>
        <p className="mt-5 max-w-[52ch] text-[18px] text-dim">Fast, friendly, detailed estimates for projects across the Valley, up to Flagstaff and down to Tucson.</p>
        <ul className="mt-10 flex flex-wrap gap-2 md:mt-12 md:gap-3">
          {AREAS.map((a) => <li key={a} className="stencil">{a}</li>)}
        </ul>
        <div className="mt-10 flex flex-wrap gap-3">
          <Magnetic><a href="#estimate" className="btn btn-orange">Ask about your site</a></Magnetic>
          <Magnetic><FakeLink href="/service-areas" className="btn btn-line">All service areas</FakeLink></Magnetic>
        </div>
      </div>
    </section>
  );
}

/* 5 · Estimate request */
function Estimate() {
  const { state, send } = useContact();
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const type = String(f.get("type") || "");
    send({
      name: f.get("name"), email: f.get("email"), phone: f.get("phone"),
      message: `${type ? `Project: ${type}\n` : ""}${f.get("message") || ""}`, company_website: f.get("company_website"),
    });
  };
  return (
    <section id="estimate" className="concrete slant-top relative overflow-hidden text-ink">
      <div className="seams-ink pointer-events-none absolute inset-0" />
      <div className="wrap relative grid gap-12 py-20 md:py-28 lg:grid-cols-[.9fr_1.1fr] lg:gap-16">
        <div>
          <p className="kicker text-orange-d">Free estimate</p>
          <h2 className="mt-3 text-[56px] leading-[0.88] md:text-[92px]">Tell us about<br /><span className="text-orange-d">the job.</span></h2>
          <p className="mt-6 max-w-[44ch] text-[18px] text-grey">Office remodel, tenant improvement, new building or the work around it. Send the basics and we will get back to you with next steps.</p>
          <div className="mt-8 space-y-3 text-[17px]">
            <a href={FACTS.phoneHref} className="block font-display text-[48px] leading-none no-underline hover:text-orange-d">{FACTS.phone}</a>
            <a href={`mailto:${FACTS.email}`} className="block font-semibold no-underline hover:text-orange-d">{FACTS.email}</a>
            <a href={FACTS.maps} target="_blank" rel="noopener" className="block text-grey no-underline hover:text-ink">{FACTS.street}, {FACTS.city}</a>
          </div>
        </div>
        <div className="plaque-form relative p-6 md:p-10">
          {state === "done" ? (
            <div className="grid min-h-[380px] place-items-center text-center">
              <div>
                <Mark className="mx-auto h-16 w-auto" />
                <p className="mt-5 font-display text-[48px] uppercase leading-none">Request received.</p>
                <p className="mt-3 text-[17px] text-grey">Thanks. The team will be in touch. For anything urgent call {FACTS.phone}.</p>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
              <label className="field">Name<input name="name" required autoComplete="name" /></label>
              <label className="field">Phone<input name="phone" type="tel" autoComplete="tel" /></label>
              <label className="field sm:col-span-2">Email<input name="email" type="email" required autoComplete="email" /></label>
              <label className="field sm:col-span-2">Type of project
                <select name="type" defaultValue="">
                  <option value="">Choose one</option>
                  {SERVICES.map((s) => <option key={s.slug}>{s.title}</option>)}
                  <option>Something else</option>
                </select>
              </label>
              <label className="field sm:col-span-2">About the project<textarea name="message" rows={4} required placeholder="Location, size, timing" /></label>
              <input type="text" name="company_website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
              <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
                <Magnetic><button type="submit" className="btn btn-ink" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Request my estimate"}</button></Magnetic>
                {state === "error" && <p className="text-[15px] font-semibold text-[#9B2C1C]">That didn't send. Please call {FACTS.phone}.</p>}
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

/** Slow photo parallax for [data-par] images (desktop, motion allowed). */
function useParallax() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(min-width: 768px)").matches) return;
    const imgs = [...document.querySelectorAll<HTMLElement>("[data-par]")];
    let raf = 0;
    const f = () => { raf = 0; const vh = innerHeight; imgs.forEach((im) => { const b = im.parentElement!.getBoundingClientRect(); const k = (b.top + b.height / 2 - vh / 2) / vh; im.style.transform = `translateY(${(-k * 9).toFixed(2)}%)`; }); };
    const on = () => { if (!raf) raf = requestAnimationFrame(f); };
    f(); addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
}

export function Home() {
  useParallax();
  return (
    <>
      <Hero />
      <Plaques />
      <Trades />
      <OneRoof />
      <Areas />
      <Estimate />
    </>
  );
}
