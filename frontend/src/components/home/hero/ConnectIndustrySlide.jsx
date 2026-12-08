import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Briefcase, Cpu, GraduationCap, Wrench } from "lucide-react";
import { DEMO_LINK, useReducedMotion } from "./heroShared";

/* Slide 3 — Connect Institute with Industry.
   Illustration: /public/images/hero/connect/bridge.svg
   (students cross a bridge from Institute to Industry; the 4 stepping
   stones on the bridge are the 4 pillars listed below). */
const PILLARS = [
    { id: "training", title: "Industry-oriented training", icon: GraduationCap },
    { id: "tech", title: "Emerging technology programs", icon: Cpu },
    { id: "projects", title: "Hands-on projects", icon: Wrench },
    { id: "placement", title: "Placement support", icon: Briefcase },
];

const TRAININGS = ["Embedded Systems", "Industrial IoT", "Autonomous Robotics", "ROS", "VLSI", "Industrial Automation", "Drones"];

const EXPLORE_LINK = "/courses";
const STEP_MS = 1500; // matches the stepping-stone pulse in the illustration

export default function ConnectIndustrySlide() {
    const [active, setActive] = useState(0);
    const [paused, setPaused] = useState(false);
    const reducedMotion = useReducedMotion();

    useEffect(() => {
        if (paused || reducedMotion) return;
        const t = setTimeout(() => setActive((a) => (a + 1) % PILLARS.length), STEP_MS);
        return () => clearTimeout(t);
    }, [active, paused, reducedMotion]);

    return (
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 pb-12 pt-10 sm:px-8 sm:pt-14 lg:min-h-[calc(89vh-44px)] lg:grid-cols-[0.95fr_1.05fr] lg:gap-14 lg:px-10 lg:py-14">
            {/* ---------- TEXT ---------- */}
            <div>
                <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.2em] text-red-600 sm:text-xs">
                    <span className="h-[3px] w-8 rounded-full bg-red-600" />
                    For Colleges and Organisations
                </p>

                <h1 className="mt-4 text-[2.4rem] font-extrabold uppercase leading-[1] tracking-tight text-slate-900 sm:text-6xl xl:text-[4.25rem]">
                    Connect Institute
                    <span className="block">
                        with <span className="text-red-600">Industry</span>
                    </span>
                </h1>

                <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                    Empowering institutions and organisations with industry-oriented training, emerging technology
                    programs, hands-on projects, and placement support to build a skilled, future-ready workforce.
                </p>

                <ul className="mt-6 flex flex-wrap gap-2" aria-label="Industrial training areas">
                    {TRAININGS.map((t) => (
                        <li key={t} className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[13px] font-semibold text-slate-700 shadow-sm">
                            {t}
                        </li>
                    ))}
                </ul>

                <div className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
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

            {/* ---------- BRIDGE ILLUSTRATION + 4 PILLARS ---------- */}
            <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
                <div className="mx-auto w-full max-w-[600px] overflow-hidden rounded-[2rem] shadow-2xl shadow-slate-900/15 ring-1 ring-black/5">
                    <img
                        src="/images/hero/connect/bridge.svg"
                        alt="Students crossing a bridge from an institute to industry, passing training, emerging technology, projects and placement on the way"
                        className="block h-auto w-full"
                    />
                </div>

                <ol className="mx-auto mt-5 grid max-w-[600px] grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
                    {PILLARS.map((p, i) => {
                        const Icon = p.icon;
                        const on = active === i;
                        return (
                            <li key={p.id}>
                                <button
                                    type="button"
                                    onMouseEnter={() => setActive(i)}
                                    onClick={() => setActive(i)}
                                    aria-pressed={on}
                                    className={`flex h-full w-full items-center gap-2 rounded-xl border px-3 py-2.5 text-left transition-all duration-300 ${on ? "border-slate-900 bg-slate-900 text-white shadow-lg" : "border-slate-200 bg-white text-slate-700"}`}
                                >
                                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${on ? (i === 3 ? "bg-red-600" : "bg-white/15") : "bg-slate-100"}`}>
                                        <Icon className="h-4 w-4" />
                                    </span>
                                    <span className="text-xs font-bold leading-snug sm:text-[13px]">{p.title}</span>
                                </button>
                            </li>
                        );
                    })}
                </ol>
            </div>
        </div>
    );
}
