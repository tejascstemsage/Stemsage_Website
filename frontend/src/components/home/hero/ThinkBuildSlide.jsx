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
        tag: "Plan and prototype the idea",
        image: "/images/hero/think-build/think.webp",
        position: "50% 66%",
    },
    {
        id: "build",
        word: "Build",
        tag: "Wire, code, assemble",
        image: "/images/hero/think-build/build.webp",
        position: "20% 74%",
    },
    {
        id: "real",
        word: "Make",
        tag: "Robots that compete on the field",
        image: "/images/hero/think-build/make-real.webp",
        position: "40% 50%",
    },
];

const TOPICS = ["AI", "Robotics", "STEM", "Drones", "Electronics", "Innovation"];
const EXPLORE_LINK = "/services";
const STEP_MS = 3000;

/* Card placement for the staircase (desktop). */
const CARD_LAYOUT = [
    "lg:left-0 lg:top-0 lg:w-[50%] lg:aspect-[16/10]",
    "lg:left-[25%] lg:top-[33%] lg:w-[50%] lg:aspect-[16/10]",
    "lg:right-0 lg:top-[54%] lg:w-[40%] lg:aspect-square",
];

function StepCard({ step, index, active, onActivate }) {
    return (
        <button
            type="button"
            onMouseEnter={onActivate}
            onFocus={onActivate}
            onClick={onActivate}
            aria-pressed={active}
            aria-label={`Step ${index + 1}: ${step.word} it. ${step.tag}`}
            className={`group relative block w-full overflow-hidden rounded-2xl bg-slate-200 text-left shadow-xl outline-none ring-red-600 ring-offset-2 transition-all duration-700 ease-out focus-visible:ring-2 lg:absolute ${CARD_LAYOUT[index]} ${active ? "z-20 shadow-slate-900/25 lg:scale-[1.04]" : "z-10 shadow-slate-900/10"} aspect-[3/4] sm:aspect-[4/3]`}
        >
            <img
                src={step.image}
                alt=""
                loading={index === 0 ? "eager" : "lazy"}
                className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ${active ? "saturate-100 brightness-100" : "saturate-[0.5] brightness-90"}`}
                style={{ objectPosition: step.position }}
            />
            <div
                className={`absolute inset-0 transition-opacity duration-700 ${active ? "opacity-100" : "opacity-60"}`}
                style={{ background: "linear-gradient(to top, rgba(15,27,61,0.88) 0%, rgba(15,27,61,0.15) 55%, rgba(15,27,61,0) 75%)" }}
            />
            
            <div className="absolute bottom-0 left-0 flex items-end gap-3 p-2.5 sm:p-5">
                <span className={`flex h-7 w-7 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full text-sm font-extrabold transition-colors duration-500 ${active ? "bg-red-600 text-white" : "bg-white text-slate-900"}`}>
                    {index + 1}
                </span>
                <span className={`hidden transition-opacity duration-500 sm:block ${active ? "opacity-100" : "opacity-0"}`}>
                    <span className="block text-lg font-extrabold uppercase leading-none tracking-tight text-white sm:text-xl">
                        {step.word} it{index === 2 ? " real" : ""}
                    </span>
                    <span className="mt-1 block text-xs text-white/85 sm:text-sm">{step.tag}</span>
                </span>
            </div>
        </button>
    );
}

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

            {/* ---------- STAIRCASE OF 3 PHOTO CARDS ---------- */}
            <div
                className="relative grid grid-cols-3 gap-2 sm:gap-3 lg:block lg:h-[560px]"
                onMouseEnter={() => setPaused(true)}
                onMouseLeave={() => setPaused(false)}
            >
                {/* Dashed path joining the steps (desktop) */}
                <svg
                    className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                >
                    <path
                        d="M 20 30 C 20 45, 30 45, 40 52 S 68 60, 80 70"
                        fill="none"
                        stroke="#8b5cf6"
                        strokeOpacity="0.55"
                        strokeWidth="0.6"
                        strokeDasharray="2 1.6"
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                        style={{ strokeWidth: 3 }}
                    />
                </svg>

                {STEPS.map((s, i) => (
                    <StepCard
                        key={s.id}
                        step={s}
                        index={i}
                        active={active === i}
                        onActivate={() => setActive(i)}
                    />
                ))}
            </div>
        </div>
    );
}
