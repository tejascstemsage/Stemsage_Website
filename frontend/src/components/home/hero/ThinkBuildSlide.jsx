import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { DEMO_LINK, useReducedMotion } from "./heroShared";

/* Slide 2 — Think It, Build It, Make It Real.
   Year-long curriculums + lab setup for schools.
   Photos: /public/images/hero/think-build/ */
const STEPS = [
    {
        id: "think",
        word: "Think",
        tag: "Spark an idea and sketch it",
        image: "/images/hero/think-build/think.svg",
        position: "50% 50%",
    },
    {
        id: "build",
        word: "Build",
        tag: "Wire, code, assemble",
        image: "/images/hero/think-build/build.svg",
        position: "50% 50%",
    },
    {
        id: "real",
        word: "Make",
        tag: "Watch it work in the real world",
        image: "/images/hero/think-build/make-real.svg",
        position: "50% 50%",
    },
];

const TOPICS = ["AI", "Robotics", "STEM", "Drones", "Electronics", "Innovation"];
const EXPLORE_LINK = "/services";
const STEP_MS = 4000;

export default function ThinkBuildSlide() {
    const [active, setActive] = useState(0);
    const [paused, setPaused] = useState(false);
    const reducedMotion = useReducedMotion();

    useEffect(() => {
        if (paused || reducedMotion) return;
        const t = setTimeout(() => setActive((a) => (a + 1) % STEPS.length), STEP_MS);
        return () => clearTimeout(t);
    }, [active, paused, reducedMotion]);

    const lineClass = (i) =>
        `block transition-colors duration-500 ${active === i ? "text-slate-900" : "text-slate-300"}`;
    const itClass = (i) =>
        `transition-colors duration-500 ${active === i ? "text-red-600" : "text-slate-300"}`;

    return (
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 pb-12 pt-10 sm:px-8 sm:pt-14 lg:min-h-[calc(89vh-44px)] lg:grid-cols-[0.95fr_1.05fr] lg:gap-14 lg:px-10 lg:py-14">
            {/* ---------- TEXT ---------- */}
            <div>
                <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.2em] text-red-600 sm:text-xs">
                    <span className="h-[3px] w-8 rounded-full bg-red-600" />
                    Curriculum and Lab Setup for Schools
                </p>

                <h1
                    className="mt-4 text-[2.5rem] font-extrabold uppercase leading-[1] tracking-tight sm:text-6xl xl:text-[4.5rem]"
                    onMouseLeave={() => setPaused(false)}
                >
                    <span className={lineClass(0)} onMouseEnter={() => { setActive(0); setPaused(true); }}>
                        Think <span className={itClass(0)}>It</span>
                    </span>
                    <span className={lineClass(1)} onMouseEnter={() => { setActive(1); setPaused(true); }}>
                        Build <span className={itClass(1)}>It</span>
                    </span>
                    <span className={lineClass(2)} onMouseEnter={() => { setActive(2); setPaused(true); }}>
                        Make <span className={itClass(2)}>It</span> Real
                    </span>
                </h1>

                <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg">
                    Year-long curriculums and complete lab setup for schools, so every student learns by building.
                </p>

                <ul className="mt-6 flex flex-wrap gap-2" aria-label="Curriculum areas">
                    {TOPICS.map((t) => (
                        <li
                            key={t}
                            className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-semibold text-slate-700 shadow-sm"
                        >
                            {t}
                        </li>
                    ))}
                    <li className="rounded-full bg-slate-900 px-3.5 py-1.5 text-sm font-semibold text-white">
                        + Lab Setup
                    </li>
                </ul>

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

            {/* ---------- ILLUSTRATION STAGE ---------- */}
            <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
                <div className="relative mx-auto aspect-[6/5] w-full max-w-[560px] overflow-hidden rounded-[2rem] bg-[#EEF1F8] shadow-2xl shadow-slate-900/15 ring-1 ring-black/5">
                    {STEPS.map((step, i) => (
                        <img
                            key={step.id}
                            src={step.image}
                            alt={`${step.word} it${i === 2 ? " real" : ""}: ${step.tag}`}
                            loading={i === 0 ? "eager" : "lazy"}
                            className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out ${active === i ? "scale-100 opacity-100" : "scale-[1.04] opacity-0"}`}
                        />
                    ))}
                </div>

                {/* Step selector */}
                <ol className="mx-auto mt-5 grid max-w-[560px] grid-cols-3 gap-2 sm:gap-3">
                    {STEPS.map((step, i) => (
                        <li key={step.id}>
                            <button
                                type="button"
                                onClick={() => setActive(i)}
                                onMouseEnter={() => setActive(i)}
                                aria-pressed={active === i}
                                className={`relative w-full overflow-hidden rounded-xl border px-3 py-3 text-left transition-all duration-300 ${active === i ? "border-slate-900 bg-slate-900 text-white shadow-lg" : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"}`}
                            >
                                <span className="flex items-center gap-2">
                                    <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold ${active === i ? "bg-red-600 text-white" : "bg-slate-100 text-slate-700"}`}>
                                        {i + 1}
                                    </span>
                                    <span className="text-[13px] font-extrabold uppercase leading-tight tracking-tight sm:text-sm">
                                        {step.word} it{i === 2 ? " real" : ""}
                                    </span>
                                </span>
                                <span className={`mt-1 hidden text-xs leading-snug sm:block ${active === i ? "text-white/75" : "text-slate-500"}`}>
                                    {step.tag}
                                </span>
                                {active === i && !paused && !reducedMotion && (
                                    <span
                                        key={`p-${active}`}
                                        className="absolute bottom-0 left-0 h-[3px] bg-red-500"
                                        style={{ animation: `tbProgress ${STEP_MS}ms linear forwards` }}
                                    />
                                )}
                            </button>
                        </li>
                    ))}
                </ol>
                <style>{`@keyframes tbProgress { from { width: 0% } to { width: 100% } }`}</style>
            </div>
        </div>
    );
}
