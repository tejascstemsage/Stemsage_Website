import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useReducedMotion } from "./hero/heroShared";
import FutureMakerSlide from "./hero/FutureMakerSlide";
import ThinkBuildSlide from "./hero/ThinkBuildSlide";
import ConnectIndustryPhotoSlide from "./hero/ConnectIndustryPhotoSlide";
import EmpowerEducatorsSlide from "./hero/EmpowerEducatorsSlide";

/* ============================================================
   HERO — slides are being designed one by one.
   For review, open a slide with ?hero=1, ?hero=2 ...
   (How the finished slides rotate will be decided once all
   4 are approved.)
   ============================================================ */
const SLIDES = [
    { key: "1", tab: "Students", Component: FutureMakerSlide },
    { key: "2", tab: "Schools", Component: ThinkBuildSlide },
    { key: "3", tab: "Colleges", Component: ConnectIndustryPhotoSlide },
    { key: "4", tab: "Teachers", Component: EmpowerEducatorsSlide },
];
/* Review: ?hero=2b / 2c pins one version; ?s2=b / ?s2=c tries it inside the rotation */
const REVIEW = { "2b": "b", "2c": "c" };
const ROTATE_MS = 11000;

const TICKER_ITEMS = [
    "Electronics", "Internet of Things", "Robotics", "3D Printing",
    "Drones", "Space Science", "STEM", "Workshops", "Bootcamps",
    "STEM Labs", "Robotics Lab", "Innovation Labs", "Design Thinking Lab",
    "Teacher Capacity Building Program", "Mobile Lab", "Programming",
    "Competitions", "Educational Kits", "Yearlong Curriculum", "21st Century Skills",
];

function HeroSection() {
    const [params] = useSearchParams();
    const review = REVIEW[params.get("hero")] || ({ b: "b", c: "c" })[params.get("s2")];
    const forced = REVIEW[params.get("hero")] ? 1 : SLIDES.findIndex((sl) => sl.key === params.get("hero"));
    const [current, setCurrent] = useState(forced >= 0 ? forced : 0);
    const [paused, setPaused] = useState(false);
    const reducedMotion = useReducedMotion();
    const locked = forced >= 0; // ?hero=N shows one slide only (for review)

    useEffect(() => {
        if (locked || paused || reducedMotion) return;
        const t = setTimeout(() => setCurrent((c) => (c + 1) % SLIDES.length), ROTATE_MS);
        return () => clearTimeout(t);
    }, [current, paused, reducedMotion, locked]);

    return (
        <section
            className="relative w-full overflow-hidden bg-white"
            aria-roledescription="carousel"
            aria-label="STEMSAGE highlights"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
        >
            {/* Grid background (brand pattern) */}
            <div
                className="pointer-events-none absolute inset-0 opacity-60"
                style={{
                    backgroundImage:
                        "radial-gradient(circle, #d4d4d8 2.5px, transparent 3px), linear-gradient(#ececf0 1px, transparent 1px), linear-gradient(90deg, #ececf0 1px, transparent 1px)",
                    backgroundSize: "64px 64px",
                    backgroundPosition: "-32px -32px, 0 0, 0 0",
                    maskImage: "linear-gradient(to right, black 35%, transparent 75%)",
                    WebkitMaskImage: "linear-gradient(to right, black 35%, transparent 75%)",
                }}
            />

            {/* ---------- AUDIENCE TABS ---------- */}
            <div className="relative mx-auto max-w-7xl px-5 pt-6 sm:px-8 lg:px-10">
                <div className="flex gap-1 overflow-x-auto rounded-full border border-slate-200 bg-white/80 p-1 shadow-sm backdrop-blur sm:inline-flex" role="tablist" aria-label="Choose who you are">
                    {SLIDES.map((sl, i) => {
                        const on = current === i;
                        return (
                            <button
                                key={sl.key}
                                type="button"
                                role="tab"
                                aria-selected={on}
                                onClick={() => setCurrent(i)}
                                className={`relative flex-1 overflow-hidden whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold transition-colors duration-300 sm:flex-none sm:px-5 sm:text-sm ${on ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"}`}
                            >
                                {sl.tab}
                                {on && !locked && !paused && !reducedMotion && (
                                    <span key={`bar-${current}`} className="absolute bottom-0 left-0 h-[3px] bg-red-500" style={{ animation: `heroTab ${ROTATE_MS}ms linear forwards` }} />
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* ---------- SLIDES ----------
                All 4 are stacked in the same grid cell, so the hero always
                takes the height of the tallest slide (no jumping). Only the
                active one is visible and interactive. */}
            <div className="grid">
                {SLIDES.map((sl, i) => {
                    const Slide = sl.Component;
                    const on = current === i;
                    return (
                        <div
                            key={sl.key}
                            className={`col-start-1 row-start-1 flex items-center transition-opacity duration-700 ease-out ${on ? "opacity-100" : "pointer-events-none opacity-0"}`}
                            aria-hidden={!on}
                            inert={!on}
                        >
                            <div className="w-full">
                                <Slide {...(i === 1 ? { variant: review || "b" } : {})} />
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* ---------- TECHNOLOGY STRIP (separator) — navy with red dots ---------- */}
            <div className="relative w-full overflow-hidden whitespace-nowrap bg-navy-900 py-[11px]">
                <div className="hero-ticker-track inline-flex">
                    {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
                        <span
                            key={idx}
                            className="inline-flex items-center px-[18px] text-[13px] font-bold uppercase tracking-[0.05em] text-white"
                            aria-hidden={idx >= TICKER_ITEMS.length}
                        >
                            {item}
                            <span className="ml-[18px] text-[10px] text-red-400">●</span>
                        </span>
                    ))}
                </div>
            </div>

            <style>{`
                @keyframes heroTab { from { width: 0% } to { width: 100% } }
                @keyframes heroIn { from { opacity: 0; transform: translateY(10px) } to { opacity: 1; transform: none } }
                @keyframes heroTicker { from { transform: translateX(0); } to { transform: translateX(-50%); } }
                .hero-ticker-track { animation: heroTicker 35s linear infinite; will-change: transform; }
                .hero-ticker-track:hover { animation-play-state: paused; }
                @media (prefers-reduced-motion: reduce) { .hero-ticker-track { animation: none; } }
            `}</style>
        </section>
    );
}

export default HeroSection;
