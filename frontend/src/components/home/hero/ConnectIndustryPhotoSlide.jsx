import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Briefcase, Cpu, GraduationCap, Wrench } from "lucide-react";
import { DEMO_LINK, useReducedMotion } from "./heroShared";

/* Slide 3 (photo version) — Connect Institute with Industry.
   A journey line from INSTITUTE to INDUSTRY with 4 stops; the big photo
   changes with each stop. Photos: /public/images/hero/connect/ (Team folder). */
const STOPS = [
    { id: "training", title: "Industry-oriented training", line: "Teams learn on real industrial builds", icon: GraduationCap, image: "/images/hero/connect/training.webp", position: "50% 45%" },
    { id: "tech", title: "Emerging technology programs", line: "Drones, IoT, robotics and more", icon: Cpu, image: "/images/hero/connect/tech.webp", position: "45% 42%" },
    { id: "projects", title: "Hands-on projects", line: "Prototype, wire and test real ideas", icon: Wrench, image: "/images/hero/connect/projects.webp", position: "50% 70%" },
    { id: "placement", title: "Placement support", line: "Job-ready skills, straight into industry", icon: Briefcase, image: "/images/hero/connect/placement.webp", position: "50% 55%" },
];

const TRAININGS = ["Embedded Systems", "Industrial IoT", "Autonomous Robotics", "ROS", "VLSI", "Industrial Automation", "Drones"];
const EXPLORE_LINK = "/courses";
const STEP_MS = 3500;

export default function ConnectIndustryPhotoSlide() {
    const [active, setActive] = useState(0);
    const [paused, setPaused] = useState(false);
    const reducedMotion = useReducedMotion();

    useEffect(() => {
        if (paused || reducedMotion) return;
        const t = setTimeout(() => setActive((a) => (a + 1) % STOPS.length), STEP_MS);
        return () => clearTimeout(t);
    }, [active, paused, reducedMotion]);

    const progress = (active / (STOPS.length - 1)) * 100;

    return (
        <div className="relative mx-auto grid max-w-7xl items-center gap-7 px-5 pb-12 pt-6 sm:px-8 sm:pt-8 lg:min-h-[calc(89vh-100px)] lg:grid-cols-[0.95fr_1.05fr] lg:gap-14 lg:px-10 lg:py-14">
            {/* ---------- TEXT ---------- */}
            <div>
                <h1 className="text-[2.4rem] font-extrabold uppercase leading-[1] tracking-tight text-slate-900 sm:text-6xl xl:text-[4.25rem]">
                    Connect Institute
                    <span className="block">with <span className="text-red-600">Industry</span></span>
                </h1>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                    Empowering institutions and organisations with industry-oriented training, emerging technology
                    programs, hands-on projects, and placement support to build a skilled, future-ready workforce.
                </p>
                <ul className="mt-6 flex flex-wrap gap-2" aria-label="Industrial training areas">
                    {TRAININGS.map((t) => (
                        <li key={t} className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[13px] font-semibold text-slate-700 shadow-sm">{t}</li>
                    ))}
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

            {/* ---------- JOURNEY LINE + PHOTO ---------- */}
            <div className="mx-auto w-full max-w-[580px]" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
                {/* Institute ●—●—●—● Industry */}
                <div className="flex items-center gap-3">
                    <span className="shrink-0 rounded-full bg-slate-900 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.12em] text-white sm:px-3 sm:text-[11px]">Institute</span>
                    <div className="relative flex min-w-0 flex-1 items-center justify-between">
                        <div className="absolute inset-x-3 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-slate-200" />
                        <div
                            className="absolute left-3 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-red-600 transition-all duration-700 ease-out"
                            style={{ width: `calc((100% - 1.5rem) * ${progress / 100})` }}
                        />
                        {STOPS.map((s, i) => {
                            const Icon = s.icon;
                            const done = i <= active;
                            return (
                                <button
                                    key={s.id}
                                    type="button"
                                    onClick={() => setActive(i)}
                                    onMouseEnter={() => setActive(i)}
                                    aria-label={s.title}
                                    aria-pressed={active === i}
                                    className={`relative z-10 flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all duration-500 sm:h-10 sm:w-10 ${active === i ? "scale-110 border-red-600 bg-red-600 text-white shadow-lg shadow-red-600/30" : done ? "border-red-600 bg-white text-red-600" : "border-slate-200 bg-white text-slate-400"}`}
                                >
                                    <Icon className="h-4 w-4" />
                                </button>
                            );
                        })}
                    </div>
                    <span className="shrink-0 rounded-full bg-red-600 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.12em] text-white sm:px-3 sm:text-[11px]">Industry</span>
                </div>

                {/* Photo stage */}
                <div className="relative mt-5 aspect-[5/4] overflow-hidden rounded-[2rem] bg-slate-200 shadow-2xl shadow-slate-900/15 ring-1 ring-black/5">
                    {STOPS.map((s, i) => (
                        <img
                            key={s.id}
                            src={s.image}
                            alt={s.title}
                            loading={i === 0 ? "eager" : "lazy"}
                            className={`absolute inset-0 h-full w-full object-cover transition-all duration-1000 ease-out ${active === i ? "scale-100 opacity-100" : "scale-105 opacity-0"}`}
                            style={{ objectPosition: s.position }}
                        />
                    ))}
                    <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(15,27,61,0.9) 0%, rgba(15,27,61,0.2) 40%, rgba(15,27,61,0) 60%)" }} />
                    <div key={active} className="absolute inset-x-0 bottom-0 p-5 sm:p-7" style={{ animation: "ciUp 600ms ease-out" }}>
                        <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-red-400">Step {active + 1} of {STOPS.length}</span>
                        <p className="mt-1 text-xl font-extrabold uppercase tracking-tight text-white sm:text-3xl">{STOPS[active].title}</p>
                        <p className="mt-1 text-sm text-white/85 sm:text-base">{STOPS[active].line}</p>
                    </div>
                    <style>{`@keyframes ciUp { from { opacity: 0; transform: translateY(12px) } to { opacity: 1; transform: none } }`}</style>
                </div>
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
