import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Hammer, Lightbulb, Rocket } from "lucide-react";
import { DEMO_LINK, useReducedMotion } from "./heroShared";

/* Slide 2 (photo version) — Think It, Build It, Make It Real.
   Step line THINK -> BUILD -> MAKE IT REAL; big photo changes per step.
   Photos: /public/images/hero/think-build/*-photo.webp */
const STOPS = [
    { id: "think", title: "Think It", line: "Explore the idea with guided activity manuals", icon: Lightbulb, image: "/images/hero/think-build/think-photo.webp", position: "50% 55%" },
    { id: "build", title: "Build It", line: "Wire, assemble and code real circuits", icon: Hammer, image: "/images/hero/think-build/build-photo.webp", position: "50% 50%" },
    { id: "real", title: "Make It Real", line: "Take home a working project you built yourself", icon: Rocket, image: "/images/hero/think-build/real-photo.webp", position: "50% 35%" },
];

const TOPICS = ["AI", "Robotics", "STEM", "Drones", "Electronics", "Innovation"];
const EXPLORE_LINK = "/services";
const STEP_MS = 3500;

function Caption({ st, i, className = "" }) {
    const Icon = st.icon;
    return (
        <div className={className}>
            <span className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-red-600 text-white shadow"><Icon className="h-4 w-4" /></span>
                <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-red-300">Step {i + 1} of 3</span>
            </span>
            <p className="mt-2 text-lg font-extrabold uppercase tracking-tight sm:text-2xl" style={{ color: "#fff" }}>{st.title}</p>
            <p className="mt-0.5 text-xs text-white/85 sm:text-sm">{st.line}</p>
        </div>
    );
}

/* A — three photos rising like stairs */
function Staircase({ active, setActive }) {
    const heights = ["58%", "79%", "100%"];
    return (
        <div className="flex h-[340px] items-end gap-3 sm:h-[480px] sm:gap-4">
            {STOPS.map((st, i) => {
                const on = active === i;
                return (
                    <button key={st.id} type="button" onMouseEnter={() => setActive(i)} onClick={() => setActive(i)} aria-pressed={on} aria-label={st.title}
                        className={`relative min-w-0 overflow-hidden rounded-2xl text-left shadow-xl ring-red-600 transition-all duration-700 ease-[cubic-bezier(.22,1,.36,1)] ${on ? "-translate-y-3 ring-4 shadow-2xl shadow-slate-900/25" : ""}`}
                        style={{ height: heights[i], flexGrow: on ? 1.6 : 1, flexBasis: 0 }}>
                        <img src={st.image} alt="" className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ${on ? "" : "saturate-[0.5]"}`} style={{ objectPosition: st.position }} />
                        <div className="absolute inset-0" style={{ background: on ? "linear-gradient(to top, rgba(15,27,61,.92), rgba(15,27,61,0) 60%)" : "rgba(15,27,61,.45)" }} />
                        <span className="absolute left-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white text-sm font-extrabold text-slate-900 shadow">{i + 1}</span>
                        <div className={`absolute inset-x-0 bottom-0 p-3 transition-opacity duration-500 sm:p-5 ${on ? "opacity-100 delay-200" : "opacity-0"}`}><Caption st={st} i={i} /></div>
                        {!on && <span className="absolute bottom-4 left-3 text-sm font-extrabold uppercase text-white">{st.title}</span>}
                    </button>
                );
            })}
        </div>
    );
}

/* B — tilted polaroid cards; active one comes to the front */
function Polaroids({ active, setActive }) {
    const base = [
        { x: "0%", y: "6%", r: -7 },
        { x: "24%", y: "0%", r: 4 },
        { x: "46%", y: "9%", r: -3 },
    ];
    return (
        <div className="relative h-[380px] sm:h-[500px]">
            {STOPS.map((st, i) => {
                const on = active === i;
                const b = base[i];
                return (
                    <button key={st.id} type="button" onMouseEnter={() => setActive(i)} onClick={() => setActive(i)} aria-pressed={on} aria-label={st.title}
                        className="absolute w-[54%] rounded-md bg-white p-2.5 pb-14 text-left shadow-2xl shadow-slate-900/20 ring-1 ring-black/5 transition-all duration-700 ease-[cubic-bezier(.22,1,.36,1)] sm:p-3 sm:pb-16"
                        style={{ left: b.x, top: b.y, zIndex: on ? 30 : 10 + i, transform: `rotate(${on ? 0 : b.r}deg) scale(${on ? 1.06 : 0.94})` }}>
                        <div className="aspect-[4/5] overflow-hidden rounded-sm bg-slate-200">
                            <img src={st.image} alt="" className={`h-full w-full object-cover transition-all duration-700 ${on ? "" : "saturate-[0.5]"}`} style={{ objectPosition: st.position }} />
                        </div>
                        <span className="absolute bottom-3 left-3 right-3 flex items-center gap-2 sm:bottom-4">
                            <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${on ? "bg-red-600 text-white" : "bg-slate-100 text-slate-700"}`}>{i + 1}</span>
                            <span>
                                <span className="block text-sm font-extrabold uppercase leading-tight text-slate-900 sm:text-base">{st.title}</span>
                                <span className={`hidden text-xs text-slate-500 sm:block ${on ? "" : "sm:hidden"}`}>{st.line}</span>
                            </span>
                        </span>
                    </button>
                );
            })}
        </div>
    );
}

/* C — one frame split into 3 slanted slices; active slice widens */
function Slices({ active, setActive }) {
    return (
        <div className="relative h-[360px] overflow-hidden rounded-[1.75rem] bg-slate-900 shadow-2xl shadow-slate-900/20 sm:h-[480px]">
            <div className="absolute inset-y-0 -left-[6%] -right-[6%] flex gap-2">
                {STOPS.map((st, i) => {
                    const on = active === i;
                    return (
                        <button key={st.id} type="button" onMouseEnter={() => setActive(i)} onClick={() => setActive(i)} aria-pressed={on} aria-label={st.title}
                            className="relative h-full min-w-0 overflow-hidden text-left transition-[flex-grow] duration-700 ease-[cubic-bezier(.22,1,.36,1)]"
                            style={{ flexGrow: on ? 3 : 1, flexBasis: 0, transform: "skewX(-9deg)" }}>
                            <div className="absolute inset-y-0 -left-[25%] -right-[25%]" style={{ transform: "skewX(9deg)" }}>
                                <img src={st.image} alt="" className={`h-full w-full object-cover transition-all duration-700 ${on ? "" : "saturate-[0.4] brightness-75"}`} style={{ objectPosition: st.position }} />
                            </div>
                            <div className="absolute inset-0" style={{ background: on ? "linear-gradient(to top, rgba(15,27,61,.9), rgba(15,27,61,0) 55%)" : "rgba(15,27,61,.35)" }} />
                            <div className="absolute inset-0" style={{ transform: "skewX(9deg)" }}>
                                {on ? (
                                    <Caption st={st} i={i} className="absolute bottom-0 left-[14%] right-[10%] p-4 sm:p-6" />
                                ) : (
                                    <span className="absolute bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs font-extrabold uppercase text-white sm:text-sm" style={{ writingMode: "vertical-rl", transform: "translateX(-50%) rotate(180deg)" }}>{i + 1}. {st.title}</span>
                                )}
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

export default function ThinkBuildSlide({ variant = "a" }) {
    const [active, setActive] = useState(0);
    const [paused, setPaused] = useState(false);
    const reducedMotion = useReducedMotion();

    useEffect(() => {
        if (paused || reducedMotion) return;
        const t = setTimeout(() => setActive((a) => (a + 1) % STOPS.length), STEP_MS);
        return () => clearTimeout(t);
    }, [active, paused, reducedMotion]);

    
    return (
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 pb-12 pt-6 sm:px-8 sm:pt-8 lg:min-h-[calc(89vh-100px)] lg:grid-cols-[0.95fr_1.05fr] lg:gap-14 lg:px-10 lg:py-14">
            {/* ---------- TEXT ---------- */}
            <div>
                <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.2em] text-red-600 sm:text-xs">
                    <span className="h-[3px] w-8 rounded-full bg-red-600" />
                    Curriculum and Lab Setup for Schools
                </p>
                <h1 className="mt-4 text-[2.5rem] font-extrabold uppercase leading-[1] tracking-tight text-slate-900 sm:text-6xl xl:text-[4.5rem]">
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
                <div className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
                    <Link to={EXPLORE_LINK} className="group inline-flex items-center gap-2 rounded-full bg-red-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-red-600/20 transition-all duration-300 hover:bg-red-700 sm:px-7 sm:py-3.5">
                        Explore More
                        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </Link>
                    <Link to={DEMO_LINK} className="inline-flex items-center rounded-full border-2 border-slate-900 bg-white px-6 py-[10px] text-sm font-bold text-slate-900 transition-all duration-300 hover:bg-slate-900 hover:text-white sm:px-7 sm:py-3">
                        Book a Demo
                    </Link>
                </div>
            </div>

            {/* ---------- VISUAL (variant A / B / C) ---------- */}
            <div className="mx-auto w-full max-w-[600px]" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
                {variant === "b" ? (
                    <Polaroids active={active} setActive={setActive} />
                ) : variant === "c" ? (
                    <Slices active={active} setActive={setActive} />
                ) : (
                    <Staircase active={active} setActive={setActive} />
                )}
            </div>
        </div>
    );
}
