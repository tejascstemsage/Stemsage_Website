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

/* Journey map geometry (percent of the square stage). */
const NODE_POS = [
    { x: 24, y: 22, lx: 52, ly: 10, align: "left" },
    { x: 74, y: 50, lx: 18, ly: 46, align: "right" },
    { x: 30, y: 78, lx: 56, ly: 72, align: "left" },
];
const PATH_D = "M 24 22 C 52 14, 82 28, 74 50 S 30 62, 30 78";
const PATH_PROGRESS = [0, 50, 100];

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

            {/* ---------- JOURNEY MAP: 3 steps joined by a path ---------- */}
            <div
                className="relative mx-auto aspect-square w-full max-w-[600px]"
                onMouseEnter={() => setPaused(true)}
                onMouseLeave={() => setPaused(false)}
            >
                {/* Curved dashed path */}
                <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" aria-hidden="true">
                    <path d={PATH_D} fill="none" stroke="#CBD5E1" strokeWidth="0.8" strokeDasharray="2.2 1.8" strokeLinecap="round" />
                    <path
                        d={PATH_D}
                        fill="none"
                        stroke="#C8250E"
                        strokeWidth="0.9"
                        strokeLinecap="round"
                        pathLength="100"
                        strokeDasharray="100"
                        style={{ strokeDashoffset: 100 - PATH_PROGRESS[active], transition: "stroke-dashoffset 900ms cubic-bezier(.22,1,.36,1)" }}
                    />
                </svg>

                {STEPS.map((step, i) => {
                    const pos = NODE_POS[i];
                    const on = active === i;
                    return (
                        <div key={step.id}>
                            {/* Round illustration */}
                            <button
                                type="button"
                                onClick={() => setActive(i)}
                                onMouseEnter={() => setActive(i)}
                                aria-pressed={on}
                                aria-label={`Step ${i + 1}: ${step.word} it${i === 2 ? " real" : ""}. ${step.tag}`}
                                className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full outline-none ring-red-600 ring-offset-4 focus-visible:ring-2"
                                style={{ left: `${pos.x}%`, top: `${pos.y}%`, width: "42%", aspectRatio: "1" }}
                            >
                                <span
                                    className={`relative block h-full w-full rounded-full bg-[#EEF1F8] transition-all duration-700 ease-[cubic-bezier(.22,1,.36,1)] ${on ? "scale-100 shadow-2xl shadow-slate-900/25 ring-[6px] ring-white" : "scale-[0.74] shadow-md ring-4 ring-white/80"}`}
                                >
                                    <span className="absolute inset-0 overflow-hidden rounded-full">
                                    <img
                                        src={step.image}
                                        alt=""
                                        loading={i === 0 ? "eager" : "lazy"}
                                        className={`h-full w-full object-cover transition-all duration-700 ${on ? "opacity-100" : "opacity-60 grayscale-[0.5]"}`}
                                        style={{ objectPosition: step.position }}
                                    />
                                    </span>
                                {/* Number badge */}
                                    <span
                                        className={`absolute left-[13%] top-[9%] z-10 flex h-9 w-9 items-center justify-center rounded-full text-sm font-extrabold shadow-md transition-all duration-500 ${on ? "bg-red-600 text-white" : "bg-white text-slate-700"}`}
                                    >
                                        {i + 1}
                                    </span>
                                </span>
                            </button>

                            {/* Label next to the circle */}
                            <div
                                className={`pointer-events-none absolute w-[30%] transition-all duration-500 ${on ? "opacity-100" : "opacity-60"} ${pos.align === "right" ? "text-right" : "text-left"}`}
                                style={{ left: `${pos.lx}%`, top: `${pos.ly}%` }}
                            >
                                <p className={`text-sm font-extrabold uppercase tracking-tight sm:text-lg ${on ? "text-slate-900" : "text-slate-500"}`}>
                                    {step.word} <span className={on ? "text-red-600" : ""}>it</span>{i === 2 ? " real" : ""}
                                </p>
                                <p className="mt-0.5 hidden text-xs leading-snug text-slate-500 sm:block sm:text-sm">
                                    {step.tag}
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
