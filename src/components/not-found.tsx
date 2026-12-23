import { Link } from "@tanstack/react-router";
import { FACTS } from "@/lib/facts";

// 404: one panel that didn't stand up. It lies on the slab with the page number cast into it.
export function NotFound() {
  return (
    <section className="relative overflow-hidden bg-night text-bone">
      <div className="seams pointer-events-none absolute inset-0" />
      <div className="wrap relative grid items-center gap-12 py-16 md:grid-cols-[1fr_1fr] md:py-24">
        <div>
          <p className="kicker text-orange">Error 404</p>
          <h1 className="mt-4 text-[76px] leading-[0.86] md:text-[128px]">This one<br /><span className="text-orange">didn't stand.</span></h1>
          <p className="mt-6 max-w-[44ch] text-[18px] text-bone/85">The page you were looking for isn't on the slab. Head back to the homepage, or call <a href={FACTS.phoneHref} className="text-bone underline">{FACTS.phone}</a> and talk to a person.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/" className="btn btn-orange">Back to the homepage</Link>
            <a href={`mailto:${FACTS.email}`} className="btn btn-line">Email us</a>
          </div>
        </div>
        <div className="nf-stage" aria-hidden="true">
          <div className="nf-panel"><span className="font-display text-[clamp(90px,14vw,190px)] leading-none">404</span>
            <span className="tu-lift absolute left-[18%] top-[9%]" /><span className="tu-lift absolute right-[18%] top-[9%]" /></div>
          <div className="tu-slab nf-slab" />
        </div>
      </div>
    </section>
  );
}
