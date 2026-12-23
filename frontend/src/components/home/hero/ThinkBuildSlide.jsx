import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Hammer, Lightbulb, Rocket } from "lucide-react";
import { DEMO_LINK, useReducedMotion } from "./heroShared";

/* Slide 2 (photo version) — Think It, Build It, Make It Real.
   Step line THINK -> BUILD -> MAKE IT REAL; big photo changes per step.
   Photos: /public/images/hero/think-build/*-photo.webp */
const STOPS = [
    { id: "think", title: "Think It", line: "Imagine the robot before you build it", icon: Lightbulb, image: "/images/hero/think-build/think-photo.webp", position: "100% 10%" },
    { id: "build", title: "Build It", line: "Assemble the chassis, motors and wheels", icon: Hammer, image: "/images/hero/think-build/build-photo.webp", position: "50% 50%" },
    { id: "real", title: "Make It Real", line: "Watch your own robot come to life", icon: Rocket, image: "/images/hero/think-build/real-photo.webp", position: "50% 50%" },
];

const TOPICS = ["AI", "Robotics", "STEM", "Drones", "Electronics", "Innovation"];
const EXPLORE_LINK = "/services";
const STEP_MS = 3500;

/* Same notation as slide 1: red numbered circle, big title, one line */
function Caption({ st, i, className = "" }) {
    return (
        <div className={className}>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-red-600 text-sm font-extrabold text-white">{i + 1}</span>
            <p className="mt-3 whitespace-nowrap text-2xl font-extrabold uppercase tracking-tight sm:text-3xl" style={{ color: "#fff" }}>{st.title}</p>
            <p className="mt-1 max-w-[18rem] text-sm leading-snug text-white/85 sm:text-[15px]">{st.line}</p>
        </div>
    );
}

/* One slanted, rounded frame (same 28px radius as other slides) split into
   3 slices that follow the frame's slant; the active slice widens.
   SLANT is the angle of every edge; the frame is inset by half its slant
   so the slanted corners stay inside the column. */
const SLANT = 8; // degrees
function Slices({ active, setActive }) {
    const tan = Math.tan((SLANT * Math.PI) / 180);
    return (
        <div className="h-[360px] sm:h-[480px]" style={{ paddingInline: `calc(${tan / 2} * var(--fh))`, "--fh": "360px" }}>
            <style>{`@media (min-width: 640px) { .tb-frame-wrap { --fh: 480px; } }`}</style>
            <div className="tb-frame-wrap h-full" style={{ "--fh": "inherit" }}>
                <div
                    className="flex h-full gap-1.5 overflow-hidden rounded-[1.75rem] bg-slate-900 shadow-2xl shadow-slate-900/20 ring-1 ring-black/5"
                    style={{ transform: `skewX(-${SLANT}deg)` }}
                >
                    {STOPS.map((st, i) => {
                        const on = active === i;
                        return (
                            <button key={st.id} type="button" onMouseEnter={() => setActive(i)} onClick={() => setActive(i)} aria-pressed={on} aria-label={st.title}
                                className="relative h-full min-w-0 overflow-hidden text-left outline-none transition-[flex-grow] duration-700 ease-[cubic-bezier(.22,1,.36,1)]"
                                style={{ flexGrow: on ? 3 : 1, flexBasis: 0 }}>
                                {/* un-skew the content so photos and text stay upright */}
                                <div className="absolute inset-y-0 -left-[14%] -right-[14%]" style={{ transform: `skewX(${SLANT}deg)` }}>
                                    <img src={st.image} alt="" className={`h-full w-full object-cover transition-all duration-700 ${on ? "" : "saturate-[0.4] brightness-75"}`} style={{ objectPosition: st.position }} />
                                    <div className="absolute inset-0" style={{ background: on ? "linear-gradient(to top, rgba(15,27,61,.85), rgba(15,27,61,0) 26%)" : "rgba(15,27,61,.35)" }} />
                                </div>
                                <div className="absolute inset-0" style={{ transform: `skewX(${SLANT}deg)` }}>
                                    {on ? (
                                        <Caption st={st} i={i} className="absolute bottom-0 left-[8%] right-[8%] p-3 sm:p-5" />
                                    ) : (
                                        <span className="absolute inset-x-0 bottom-5 flex flex-col items-center">
                                            <span className="mb-3 text-xs font-extrabold text-red-400">0{i + 1}</span>
                                            <span className="whitespace-nowrap text-sm font-extrabold uppercase tracking-[0.18em] text-white sm:text-base" style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}>{st.title}</span>
                                        </span>
                                    )}
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

export default function ThinkBuildSlide() {
    const [active, setActive] = useState(0);
    const [paused, setPaused] = useState(false);
    const reducedMotion = useReducedMotion();

    useEffect(() => {
        if (paused || reducedMotion) return;
        const t = setTimeout(() => setActive((a) => (a + 1) % STOPS.length), STEP_MS);
        return () => clearTimeout(t);
    }, [active, paused, reducedMotion]);

    
    return (
        <div className="relative mx-auto grid max-w-7xl items-center gap-7 px-5 pb-12 pt-6 sm:px-8 sm:pt-8 lg:min-h-[calc(89vh-100px)] lg:grid-cols-[0.95fr_1.05fr] lg:gap-14 lg:px-10 lg:py-14">
            {/* ---------- TEXT ---------- */}
            <div>
                <h1 className="text-[2.5rem] font-extrabold uppercase leading-[1] tracking-tight text-slate-900 sm:text-6xl xl:text-[4.5rem]">
                    {STOPS.map((st, i) => (
                        <span key={st.id} className={`block transition-colors duration-500 ${active === i ? "text-slate-900" : "text-slate-300"}`}>
                            {st.title.split(" It")[0]} <span className={active === i ? "text-red-600" : ""}>It</span>{st.title.split(" It")[1]}
                        </span>
                    ))}
                </h1>
                <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg">
                    Year-long AI, Robotics, STEM, Drone, Electronics and Innovation curriculums and lab setup for schools.
                </p>
                <ul className="mt-6 flex flex-wrap gap-2" aria-label="Curriculum areas">
                    {TOPICS.map((t) => (
                        <li key={t} className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[13px] font-semibold text-slate-700 shadow-sm">{t}</li>
                    ))}
                    <li className="rounded-full bg-slate-900 px-3 py-1 text-[13px] font-semibold text-white">+ Lab Setup</li>
                </ul>
                <div className="mt-8 hidden flex-wrap lg:flex items-center gap-3 sm:gap-4">
                    <Link to={EXPLORE_LINK} className="group inline-flex items-center gap-2 rounded-full bg-red-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-red-600/20 transition-all duration-300 hover:bg-red-700 sm:px-7 sm:py-3.5">
                        Explore More
                        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </Link>
                    <Link to={DEMO_LINK} className="inline-flex items-center rounded-full border-2 border-slate-900 bg-white px-6 py-[10px] text-sm font-bold text-slate-900 transition-all duration-300 hover:bg-slate-900 hover:text-white sm:px-7 sm:py-3">
                        Book a Demo
                    </Link>
                </div>
            </div>

            {/* ---------- SLANTED FRAME WITH 3 SLICES ---------- */}
            <div className="mx-auto w-full max-w-[600px]" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
                <Slices active={active} setActive={setActive} />
            </div>
            {/* Buttons below the visual on mobile */}
            <div className="flex flex-wrap lg:hidden items-center gap-3 sm:gap-4">
                <Link to={EXPLORE_LINK} className="group inline-flex items-center gap-2 rounded-full bg-red-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-red-600/20 transition-all duration-300 hover:bg-red-700 sm:px-7 sm:py-3.5">
                    Explore More
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
                <Link to={DEMO_LINK} className="inline-flex items-center rounded-full border-2 border-slate-900 bg-white px-6 py-[10px] text-sm font-bold text-slate-900 transition-all duration-300 hover:bg-slate-900 hover:text-white sm:px-7 sm:py-3">
                    Book a Demo
                </Link>
            </div>
        </div>
    );
}
