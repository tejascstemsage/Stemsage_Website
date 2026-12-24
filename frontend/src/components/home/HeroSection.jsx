import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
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
    const forced = SLIDES.findIndex((sl) => sl.key === params.get("hero"));
    const [current, setCurrent] = useState(forced >= 0 ? forced : 0);
    const [paused, setPaused] = useState(false);
    const reducedMotion = useReducedMotion();
    const [touchX, setTouchX] = useState(null);
    const onTouchEnd = (e) => {
        if (touchX === null || locked) return;
        const dx = e.changedTouches[0].clientX - touchX;
        if (Math.abs(dx) > 50) setCurrent((c) => (c + (dx < 0 ? 1 : -1) + SLIDES.length) % SLIDES.length);
        setTouchX(null);
    };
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

            {/* ---------- SLIDES ----------
                All 4 are stacked in the same grid cell, so the hero always
                takes the height of the tallest slide (no jumping). Only the
                active one is visible and interactive. */}
            <div className="grid" onTouchStart={(e) => setTouchX(e.touches[0].clientX)} onTouchEnd={onTouchEnd}>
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
                            {/* side padding keeps content clear of the arrows */}
                            <div className="w-full px-3 sm:px-12 xl:px-14 [&_.grid>*]:min-w-0">
                                <Slide />
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* ---------- PREV / NEXT ARROWS ---------- */}
            {!locked && (
                <>
                    <button
                        type="button"
                        onClick={() => setCurrent((c) => (c - 1 + SLIDES.length) % SLIDES.length)}
                        aria-label="Previous slide"
                        className="absolute left-1 top-[calc(50%-22px)] z-20 hidden sm:flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-800 shadow-lg backdrop-blur transition-all duration-300 hover:border-red-600 hover:bg-red-600 hover:text-white sm:left-3 sm:h-11 sm:w-11 xl:left-6 xl:h-12 xl:w-12"
                    >
                        <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                        type="button"
                        onClick={() => setCurrent((c) => (c + 1) % SLIDES.length)}
                        aria-label="Next slide"
                        className="absolute right-1 top-[calc(50%-22px)] z-20 hidden sm:flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-800 shadow-lg backdrop-blur transition-all duration-300 hover:border-red-600 hover:bg-red-600 hover:text-white sm:right-3 sm:h-11 sm:w-11 xl:right-6 xl:h-12 xl:w-12"
                    >
                        <ChevronRight className="h-5 w-5" />
                    </button>
                </>
            )}

            {/* ---------- PAGINATION DOTS (mobile only) ---------- */}
            {!locked && (
                <div className="relative flex justify-center gap-3.5 pb-6 sm:hidden" role="tablist" aria-label="Choose slide">
                    {SLIDES.map((sl, i) => (
                        <button
                            key={sl.key}
                            type="button"
                            role="tab"
                            aria-selected={current === i}
                            aria-label={`Hero slide ${i + 1}`}
                            onClick={() => setCurrent(i)}
                            className={`relative h-2.5 rounded-full transition-all after:absolute after:-inset-x-[7px] after:-inset-y-[17px] duration-300 ${current === i ? "w-7 bg-red-600" : "w-2.5 bg-slate-300"}`}
                        />
                    ))}
                </div>
            )}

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
