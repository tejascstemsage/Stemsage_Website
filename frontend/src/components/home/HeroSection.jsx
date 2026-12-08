import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

/* ============================================================
   HERO — Slide 1: STEMSAGE Future Maker Framework
   5 student outcomes shown as expanding photo panels.
   Photos: /public/images/hero/future-maker/*.webp
   (April 2023 Arduino & Robotics Summer Camp)
   ============================================================ */
const OUTCOMES = [
    {
        id: "think",
        title: "Think",
        line: "Ask questions and imagine new ideas",
        image: "/images/hero/future-maker/think.webp",
        position: "96% 40%",
    },
    {
        id: "create",
        title: "Create",
        line: "Design and build real working projects",
        image: "/images/hero/future-maker/create.webp",
        position: "55% 55%",
    },
    {
        id: "solve",
        title: "Solve",
        line: "Find problems, test and fix them with logic",
        image: "/images/hero/future-maker/solve.webp",
        position: "60% 45%",
    },
    {
        id: "lead",
        title: "Lead",
        line: "Work in teams and guide others",
        image: "/images/hero/future-maker/lead.webp",
        position: "12% 40%",
    },
    {
        id: "compete",
        title: "Compete",
        line: "Prove skills at national and international events",
        image: "/images/hero/future-maker/compete.webp",
        position: "50% 60%",
    },
];

const DEMO_LINK = "/contact";
const EXPLORE_LINK = "/about";
const STEP_MS = 3200;

const TICKER_ITEMS = [
    "Electronics", "Internet of Things", "Robotics", "3D Printing",
    "Drones", "Space Science", "STEM", "Workshops", "Bootcamps",
    "STEM Labs", "Robotics Lab", "Innovation Labs", "Design Thinking Lab",
    "Teacher Capacity Building Program", "Mobile Lab", "Programming",
    "Competitions", "Educational Kits", "Yearlong Curriculum", "21st Century Skills",
];

function OutcomePanel({ outcome, index, active, onActivate }) {
    return (
        <button
            type="button"
            onMouseEnter={onActivate}
            onFocus={onActivate}
            onClick={onActivate}
            aria-pressed={active}
            aria-label={`${index + 1}. ${outcome.title}: ${outcome.line}`}
            className="group relative h-full min-w-0 overflow-hidden rounded-2xl bg-slate-200 text-left outline-none ring-red-600 ring-offset-2 transition-[flex-grow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:ring-2"
            style={{ flexGrow: active ? 5 : 1, flexBasis: 0 }}
        >
            <img
                src={outcome.image}
                alt=""
                loading={index < 2 ? "eager" : "lazy"}
                className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ${active ? "scale-100 saturate-100" : "scale-110 saturate-[0.35]"}`}
                style={{ objectPosition: outcome.position }}
            />
            <div
                className="absolute inset-0 transition-opacity duration-700"
                style={{
                    background: active
                        ? "linear-gradient(to top, rgba(15,27,61,0.92) 0%, rgba(15,27,61,0.35) 45%, rgba(15,27,61,0) 70%)"
                        : "linear-gradient(to top, rgba(15,27,61,0.85), rgba(15,27,61,0.55))",
                }}
            />

            {/* Collapsed: vertical label */}
            <div
                className={`absolute inset-0 flex flex-col items-center justify-end pb-5 transition-opacity duration-300 ${active ? "opacity-0" : "opacity-100 delay-200"}`}
            >
                <span className="mb-3 text-xs font-extrabold text-red-400">0{index + 1}</span>
                <span
                    className="text-sm font-extrabold uppercase tracking-[0.18em] text-white sm:text-base"
                    style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
                >
                    {outcome.title}
                </span>
            </div>

            {/* Expanded: number, title, line */}
            <div
                className={`absolute inset-x-0 bottom-0 p-4 transition-all duration-500 sm:p-6 ${active ? "translate-y-0 opacity-100 delay-300" : "translate-y-4 opacity-0"}`}
            >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-red-600 text-sm font-extrabold text-white">
                    {index + 1}
                </span>
                <p className="mt-3 whitespace-nowrap text-2xl font-extrabold uppercase tracking-tight text-white sm:text-3xl">
                    {outcome.title}
                </p>
                <p className="mt-1 max-w-[18rem] text-sm leading-snug text-white/85 sm:text-[15px]">
                    {outcome.line}
                </p>
            </div>
        </button>
    );
}

function HeroSection() {
    const [active, setActive] = useState(0);
    const [paused, setPaused] = useState(false);
    const [reducedMotion] = useState(
        () =>
            typeof window !== "undefined" &&
            !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    );

    useEffect(() => {
        if (paused || reducedMotion) return;
        const t = setTimeout(() => setActive((a) => (a + 1) % OUTCOMES.length), STEP_MS);
        return () => clearTimeout(t);
    }, [active, paused, reducedMotion]);

    return (
        <section className="relative w-full overflow-hidden bg-white" aria-label="STEMSAGE Future Maker Framework">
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

            <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 pb-12 pt-10 sm:px-8 sm:pt-14 lg:min-h-[calc(89vh-44px)] lg:grid-cols-[0.9fr_1.1fr] lg:gap-14 lg:px-10 lg:py-14">
                {/* ---------- TEXT ---------- */}
                <div>
                    <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.2em] text-red-600 sm:text-xs">
                        <span className="h-[3px] w-8 rounded-full bg-red-600" />
                        STEMSAGE Future Maker Framework
                    </p>

                    <h1 className="mt-4 text-[2.4rem] font-extrabold uppercase leading-[1] tracking-tight text-slate-900 sm:text-6xl xl:text-[4.5rem]">
                        Raising
                        <span className="block">Future <span className="text-red-600">Makers</span></span>
                    </h1>

                    <p className="mt-5 max-w-md text-base leading-relaxed text-slate-600 sm:text-lg">
                        Every STEMSAGE program builds five outcomes in every student.
                    </p>

                    {/* 5 outcomes as a numbered path */}
                    <ol className="mt-7 flex flex-wrap items-center gap-x-0.5 gap-y-2" aria-label="Five student outcomes">
                        {OUTCOMES.map((o, i) => (
                            <li key={o.id} className="flex items-center">
                                <button
                                    type="button"
                                    onMouseEnter={() => { setActive(i); setPaused(true); }}
                                    onMouseLeave={() => setPaused(false)}
                                    onClick={() => setActive(i)}
                                    className={`flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3 text-sm font-bold transition-all duration-300 ${active === i ? "bg-slate-900 text-white shadow-md" : "text-slate-700 hover:bg-slate-100"}`}
                                >
                                    <span className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-extrabold transition-colors duration-300 ${active === i ? "bg-red-600 text-white" : "bg-slate-200 text-slate-700"}`}>
                                        {i + 1}
                                    </span>
                                    {o.title}
                                </button>
                                {i < OUTCOMES.length - 1 && (
                                    <span className="h-px w-2 bg-slate-300" aria-hidden="true" />
                                )}
                            </li>
                        ))}
                    </ol>

                    <div className="mt-9 flex flex-wrap items-center gap-3 sm:gap-4">
                        <Link
                            to={EXPLORE_LINK}
                            className="group inline-flex items-center gap-2 rounded-full bg-red-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-red-600/20 transition-all duration-300 hover:bg-red-700 sm:px-7 sm:py-3.5"
                        >
                            Explore More
                            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                        </Link>
                        <Link
                            to={DEMO_LINK}
                            className="inline-flex items-center rounded-full border-2 border-slate-900 bg-white px-6 py-[10px] text-sm font-bold text-slate-900 transition-all duration-300 hover:bg-slate-900 hover:text-white sm:px-7 sm:py-3"
                        >
                            Book a Demo
                        </Link>
                    </div>
                </div>

                {/* ---------- 5 OUTCOME PANELS ---------- */}
                <div
                    className="flex h-[320px] gap-2 sm:h-[420px] sm:gap-3 lg:h-[520px]"
                    onMouseEnter={() => setPaused(true)}
                    onMouseLeave={() => setPaused(false)}
                >
                    {OUTCOMES.map((o, i) => (
                        <OutcomePanel
                            key={o.id}
                            outcome={o}
                            index={i}
                            active={active === i}
                            onActivate={() => setActive(i)}
                        />
                    ))}
                </div>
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
                @keyframes heroTicker { from { transform: translateX(0); } to { transform: translateX(-50%); } }
                .hero-ticker-track { animation: heroTicker 35s linear infinite; will-change: transform; }
                .hero-ticker-track:hover { animation-play-state: paused; }
                @media (prefers-reduced-motion: reduce) { .hero-ticker-track { animation: none; } }
            `}</style>
        </section>
    );
}

export default HeroSection;
