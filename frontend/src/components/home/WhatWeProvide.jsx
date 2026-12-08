import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Boxes, Building2, Factory, MonitorPlay, Presentation } from "lucide-react";

/* ============================================================
   WHAT WE PROVIDE — big feature tile (bento) + 6 photo tiles
   that act as the selector. Auto-advances; hover/click to pick.
   Photos: /public/images/services/
   ============================================================ */
const SERVICES = [
    {
        id: "curriculums",
        title: "Curriculums and Workshops",
        description: "Structured, hands-on learning programs in STEM, Robotics, Physical AI, Innovation, Aviation, and emerging technologies, designed to develop practical skills throughout the academic year.",
        image: "/images/services/curriculums.webp",
        position: "50% 55%",
        icon: BookOpen,
        link: "/courses",
        cta: "Explore Programs",
    },
    {
        id: "lab",
        title: "Smart Lab Setup",
        description: "End-to-end lab setup solutions for schools and colleges, from STEM and Innovation Labs to advanced Engineering Labs, equipped with modern infrastructure, tools, and technology.",
        image: "/images/services/lab-setup.webp",
        position: "60% 45%",
        icon: Building2,
        link: "/services",
        cta: "Explore Lab Solutions",
    },
    {
        id: "kits",
        title: "Smart Educational Kits",
        description: "Innovative, hands-on educational kits that make STEM concepts, electronics, robotics, and emerging technologies engaging, interactive, and accessible to learners.",
        image: "/images/services/kits.webp",
        position: "15% 70%",
        icon: Boxes,
        link: "/store",
        cta: "Explore Kits",
    },
    {
        id: "industrial",
        title: "Industrial Training Programs",
        description: "Industry-aligned technical training in Embedded Systems, Industrial IoT, Autonomous Robotics, ROS, VLSI, Industrial Automation, Drone Technology, and Advanced Circuit Design.",
        image: "/images/services/industrial.webp",
        position: "45% 50%",
        icon: Factory,
        link: "/courses",
        cta: "Explore Training Programs",
    },
    {
        id: "teachers",
        title: "Teacher Capacity Building",
        description: "Professional development programs in STEM, AI, Robotics, IoT, Design Thinking, and innovative teaching methodologies.",
        image: "/images/services/teachers.webp",
        position: "55% 50%",
        icon: Presentation,
        link: "/services",
        cta: "Explore Training",
    },
    {
        id: "digital",
        title: "Digital Learning Ecosystem",
        description: "Self-learning platforms, tutorial videos, educational resources, and digital curriculums that support flexible, technology-driven learning.",
        image: "/images/services/digital.webp",
        position: "40% 50%",
        icon: MonitorPlay,
        link: "/services",
        cta: "Explore Platforms",
    },
];

/* ---------- Card used by the Services page (kept from the previous design) ---------- */
function CardImage({ src, alt }) {
    const [hasError, setHasError] = useState(false);

    if (hasError || !src) {
        return (
            <div className="flex flex-col items-center justify-center h-full w-full bg-slate-100 text-slate-400 gap-2 opacity-40">
                <div className="h-10 w-10 rounded-lg bg-slate-300 flex items-center justify-center">
                    <svg className="h-5 w-5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                </div>
                <span className="text-[10px] font-medium text-slate-400">Service Image</span>
            </div>
        );
    }

    return (
        <img
            src={src}
            alt={alt}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={() => setHasError(true)}
        />
    );
}

export function ServiceCard({ item }) {
    return (
        <div className="group flex flex-col rounded-xl bg-white border border-slate-200 overflow-hidden shadow-sm transition-all duration-300 hover:shadow-lg hover:border-red-200 hover:-translate-y-0.5">
            {/* Top Image Area - aspect-[16/10] to match News cards */}
            <div className="w-full aspect-[16/10] overflow-hidden bg-slate-100 shrink-0 relative">
                <CardImage src={item.image} alt={item.title} />
            </div>

            {/* Divider */}
            <div className="h-px bg-slate-100" />

            {/* Bottom Text Area */}
            <div className="flex-1 flex flex-col px-5 pt-4 pb-5">
                <div>
                    <h3 className="text-base font-extrabold text-slate-900 leading-tight line-clamp-2">
                        {item.title}
                    </h3>
                    <p className="mt-2 text-sm font-medium text-slate-600 leading-snug line-clamp-4">
                        {item.description}
                    </p>
                </div>

                {/* Button */}
                <div className="mt-auto pt-4">
                    <Link
                        to={item.link}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-sm py-2.5 px-4 transition-all duration-300 shadow hover:shadow-md hover:scale-[1.02]"
                    >
                        {item.buttonText}
                    </Link>
                </div>
            </div>
        </div>
    );
}

const STEP_MS = 5000;

function WhatWeProvide() {
    const [active, setActive] = useState(0);
    const [paused, setPaused] = useState(false);
    const [reduced] = useState(
        () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    );

    useEffect(() => {
        if (paused || reduced) return;
        const t = setTimeout(() => setActive((a) => (a + 1) % SERVICES.length), STEP_MS);
        return () => clearTimeout(t);
    }, [active, paused, reduced]);

    const s = SERVICES[active];
    const Icon = s.icon;

    return (
        <section className="relative overflow-hidden border-b border-slate-100 bg-white px-5 py-16 sm:px-8 sm:py-24">
            <div className="relative mx-auto max-w-7xl">
                {/* Heading */}
                <div className="mx-auto max-w-3xl text-center">
                    <h2 className="text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl md:text-6xl">
                        What we <span className="text-red-600">Provide</span>
                    </h2>
                    <div className="mx-auto mt-4 h-[3px] w-20 rounded-full bg-red-600" />
                    <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
                        From foundational education to advanced engineering, STEMSAGE integrates learning
                        infrastructure, practical curriculums, technology products, and industry-oriented training to
                        empower learners at every stage.
                    </p>
                </div>

                <div
                    className="mt-12 grid gap-3 sm:gap-4 lg:grid-cols-[1.35fr_1fr]"
                    onMouseEnter={() => setPaused(true)}
                    onMouseLeave={() => setPaused(false)}
                >
                    {/* ---------- BIG FEATURE TILE ---------- */}
                    <article className="relative min-h-[420px] overflow-hidden rounded-[1.75rem] bg-slate-900 shadow-2xl shadow-slate-900/15 sm:min-h-[480px]">
                        {SERVICES.map((sv, i) => (
                            <img
                                key={sv.id}
                                src={sv.image}
                                alt={sv.title}
                                loading={i === 0 ? "eager" : "lazy"}
                                className={`absolute inset-0 h-full w-full object-cover transition-all duration-1000 ease-out ${active === i ? "scale-100 opacity-100" : "scale-105 opacity-0"}`}
                                style={{ objectPosition: sv.position }}
                            />
                        ))}
                        <div
                            className="absolute inset-0"
                            style={{ background: "linear-gradient(to top, rgba(15,27,61,0.95) 0%, rgba(15,27,61,0.65) 38%, rgba(15,27,61,0.05) 70%)" }}
                        />
                        <div key={active} className="absolute inset-x-0 bottom-0 p-6 sm:p-9" style={{ animation: reduced ? "none" : "wwpUp 600ms ease-out" }}>
                            <div className="flex items-center gap-3">
                                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-600 text-white shadow-lg">
                                    <Icon className="h-5 w-5" />
                                </span>
                                <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-red-300">
                                    {String(active + 1).padStart(2, "0")} / {String(SERVICES.length).padStart(2, "0")}
                                </span>
                            </div>
                            <h3 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-4xl" style={{ color: "#fff" }}>{s.title}</h3>
                            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">{s.description}</p>
                            <Link
                                to={s.link}
                                className="group mt-6 inline-flex items-center gap-2 rounded-full bg-red-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-red-600/30 transition-colors duration-300 hover:bg-red-700"
                            >
                                {s.cta}
                                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                            </Link>
                        </div>
                    </article>

                    {/* ---------- 6 PHOTO TILES (selector) ---------- */}
                    <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-2">
                        {SERVICES.map((sv, i) => {
                            const on = active === i;
                            const TIcon = sv.icon;
                            return (
                                <li key={sv.id}>
                                    <button
                                        type="button"
                                        onClick={() => setActive(i)}
                                        onMouseEnter={() => setActive(i)}
                                        aria-pressed={on}
                                        className={`group relative block aspect-[4/3] w-full overflow-hidden rounded-2xl text-left outline-none ring-red-600 ring-offset-2 transition-all duration-300 focus-visible:ring-2 lg:aspect-auto lg:h-full lg:min-h-[148px] ${on ? "ring-2 shadow-xl" : "shadow-md hover:shadow-lg"}`}
                                    >
                                        <img
                                            src={sv.image}
                                            alt=""
                                            loading="lazy"
                                            className={`absolute inset-0 h-full w-full object-cover transition-all duration-500 ${on ? "scale-105" : "scale-100 saturate-[0.6]"}`}
                                            style={{ objectPosition: sv.position }}
                                        />
                                        <div className={`absolute inset-0 transition-colors duration-300 ${on ? "bg-slate-900/45" : "bg-slate-900/60 group-hover:bg-slate-900/50"}`} />
                                        <div className="absolute inset-0 flex flex-col justify-between p-3 sm:p-4">
                                            <span className="flex items-center justify-between">
                                                <span className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors duration-300 ${on ? "bg-red-600 text-white" : "bg-white/15 text-white"}`}>
                                                    <TIcon className="h-4 w-4" />
                                                </span>
                                                <span className="text-xs font-extrabold text-white/60">{String(i + 1).padStart(2, "0")}</span>
                                            </span>
                                            <span className="text-sm font-extrabold leading-tight text-white sm:text-[15px]">{sv.title}</span>
                                        </div>
                                        {on && !paused && !reduced && (
                                            <span key={`bar-${active}`} className="absolute bottom-0 left-0 h-[3px] bg-red-500" style={{ animation: `wwpBar ${STEP_MS}ms linear forwards` }} />
                                        )}
                                    </button>
                                </li>
                            );
                        })}
                    </ol>
                </div>

                <style>{`
                    @keyframes wwpUp { from { opacity: 0; transform: translateY(14px) } to { opacity: 1; transform: none } }
                    @keyframes wwpBar { from { width: 0% } to { width: 100% } }
                `}</style>
            </div>
        </section>
    );
}

export default WhatWeProvide;
