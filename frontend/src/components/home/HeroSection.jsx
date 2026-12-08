import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

/* ============================================================
   HERO SLIDES — edit text, links and images here.

   headline: one string per line. Wrap words in *asterisks*
             to show them in STEMSAGE red.
   image:    put the final slide image in /public/images/hero/
             with the same file name (or change the path).
   ============================================================ */
const SLIDES = [
    {
        id: "future-maker",
        eyebrow: "STEMSAGE Future Maker Framework",
        headline: ["Shaping Future", "*Makers*"],
        description:
            "Every STEMSAGE program is designed around five student outcomes.",
        outcomes: ["Think", "Create", "Solve", "Lead", "Compete"],
        exploreLink: "/about",
        image: "/images/hero/slide-1.webp",
        imageAlt: "Student building a solar car model",
        imagePosition: "center",
    },
    {
        id: "think-build-make",
        eyebrow: "For Schools",
        headline: ["Think *It*", "Build *It*", "Make *It* Real"],
        description:
            "Year-long AI, Robotics, STEM, Drone, Electronics and Innovation curriculums and lab setup for schools.",
        exploreLink: "/services",
        image: "/images/hero/slide-2.webp",
        imageAlt: "STEMSAGE lab with tools and IoT poster",
        imagePosition: "center",
    },
    {
        id: "institute-industry",
        eyebrow: "For Colleges & Organisations",
        headline: ["*Connect* Institute", "with *Industry*"],
        description:
            "Empowering institutions and organisations with industry-oriented training, emerging technology programs, hands-on projects, and placement support to build a skilled, future-ready workforce.",
        exploreLink: "/courses",
        image: "/images/hero/slide-3.webp",
        imageAlt: "STEMSAGE trainer guiding students on an electronics project",
        imagePosition: "center",
    },
    {
        id: "empower-educators",
        eyebrow: "For Teachers",
        headline: ["*Empower* Educators.", "Transform *Education.*"],
        description:
            "Empowering educators with hands-on training in AI, STEM, Robotics, IoT, Design Thinking, and digital literacy to transform classroom learning.",
        exploreLink: "/services",
        image: "/images/hero/slide-4.webp",
        imageAlt: "Teacher working with students in a robotics lab",
        imagePosition: "center",
    },
];

const DEMO_LINK = "/contact";
const AUTOPLAY_MS = 6500;

const TICKER_ITEMS = [
    "Electronics", "Internet of Things", "Robotics", "3D Printing",
    "Drones", "Space Science", "STEM", "Workshops", "Bootcamps",
    "STEM Labs", "Robotics Lab", "Innovation Labs", "Design Thinking Lab",
    "Teacher Capacity Building Program", "Mobile Lab", "Programming",
    "Competitions", "Educational Kits", "Yearlong Curriculum", "21st Century Skills",
];

/* "Think *It*" → Think <span red>It</span> */
function HeadlineLine({ text }) {
    const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean);
    return (
        <span className="block">
            {parts.map((part, i) =>
                part.startsWith("*") ? (
                    <span key={i} className="text-red-600">{part.slice(1, -1)}</span>
                ) : (
                    <span key={i}>{part}</span>
                )
            )}
        </span>
    );
}

function Slide({ slide, active, index }) {
    return (
        <div
            className={`col-start-1 row-start-1 grid items-center gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12 transition-opacity duration-700 ease-out ${active ? "opacity-100" : "pointer-events-none opacity-0"}`}
            aria-hidden={!active}
            inert={!active}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${SLIDES.length}`}
        >
            {/* ---------- TEXT ---------- */}
            <div
                className={`order-2 lg:order-1 transition-all duration-700 ease-out ${active ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}
            >
                <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.2em] text-red-600 sm:text-xs">
                    <span className="h-[3px] w-8 rounded-full bg-red-600" />
                    {slide.eyebrow}
                </p>

                <h2 className="mt-4 text-[2.15rem] font-extrabold uppercase leading-[1.02] tracking-tight text-slate-900 sm:text-5xl lg:text-[3.4rem] xl:text-[4rem]">
                    {slide.headline.map((line) => (
                        <HeadlineLine key={line} text={line} />
                    ))}
                </h2>

                <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                    {slide.description}
                </p>

                {slide.outcomes && (
                    <ol className="mt-6 flex flex-wrap gap-2 sm:gap-3">
                        {slide.outcomes.map((outcome, i) => (
                            <li
                                key={outcome}
                                className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1.5 pl-1.5 pr-4 text-sm font-bold text-slate-900 shadow-sm"
                            >
                                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-red-600 text-xs font-extrabold text-white">
                                    {i + 1}
                                </span>
                                {outcome}
                            </li>
                        ))}
                    </ol>
                )}

                <div className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
                    <Link
                        to={slide.exploreLink}
                        className="group inline-flex items-center gap-2 rounded-full bg-red-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-red-600/25 transition-all duration-300 hover:bg-red-700 hover:shadow-red-600/40 sm:px-7 sm:py-3.5"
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

            {/* ---------- IMAGE ---------- */}
            <div className="relative order-1 mx-auto w-full max-w-md sm:max-w-lg lg:order-2 lg:max-w-none">
                {/* Red circle motif */}
                <div
                    className={`absolute -right-4 -top-4 aspect-square w-[72%] rounded-full bg-red-500 transition-transform duration-1000 ease-out sm:-right-6 sm:-top-6 ${active ? "scale-100" : "scale-90"}`}
                />
                <div className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] bg-slate-100 shadow-2xl shadow-slate-900/15 ring-1 ring-black/5 lg:aspect-[5/4]">
                    <img
                        src={slide.image}
                        alt={slide.imageAlt}
                        loading={index === 0 ? "eager" : "lazy"}
                        fetchPriority={index === 0 ? "high" : "auto"}
                        className={`h-full w-full object-cover transition-transform duration-[6000ms] ease-out ${active ? "scale-105" : "scale-100"}`}
                        style={{ objectPosition: slide.imagePosition }}
                    />
                </div>
            </div>
        </div>
    );
}

function HeroSection() {
    const [current, setCurrent] = useState(0);
    const [paused, setPaused] = useState(false);
    const [reducedMotion] = useState(
        () =>
            typeof window !== "undefined" &&
            !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    );

    const goTo = useCallback((i) => {
        setCurrent((i + SLIDES.length) % SLIDES.length);
    }, []);

    useEffect(() => {
        if (paused || reducedMotion) return;
        const t = setTimeout(() => goTo(current + 1), AUTOPLAY_MS);
        return () => clearTimeout(t);
    }, [current, paused, reducedMotion, goTo]);

    return (
        <section
            className="relative w-full overflow-hidden bg-white"
            aria-roledescription="carousel"
            aria-label="STEMSAGE highlights"
        >
            <h1 className="sr-only">
                STEMSAGE — AI, Robotics and STEM education, labs and training for schools, colleges and teachers
            </h1>

            {/* Grid background (brand pattern) */}
            <div
                className="pointer-events-none absolute inset-0 opacity-70"
                style={{
                    backgroundImage:
                        "radial-gradient(circle, #d4d4d8 2.5px, transparent 3px), linear-gradient(#ececf0 1px, transparent 1px), linear-gradient(90deg, #ececf0 1px, transparent 1px)",
                    backgroundSize: "64px 64px",
                    backgroundPosition: "-32px -32px, 0 0, 0 0",
                    maskImage: "linear-gradient(to bottom, black 70%, transparent)",
                    WebkitMaskImage: "linear-gradient(to bottom, black 70%, transparent)",
                }}
            />
            {/* Purple dashed accents */}
            <svg className="pointer-events-none absolute -left-10 -top-10 h-40 w-40 text-violet-500/70" viewBox="0 0 100 100" fill="none" aria-hidden="true">
                <path d="M5 70 Q 40 60 70 5" stroke="currentColor" strokeWidth="3" strokeDasharray="8 7" strokeLinecap="round" />
            </svg>
            <svg className="pointer-events-none absolute -bottom-6 -left-6 hidden h-48 w-32 text-violet-500/60 lg:block" viewBox="0 0 60 100" fill="none" aria-hidden="true">
                <path d="M5 10 Q 50 30 40 95" stroke="currentColor" strokeWidth="3" strokeDasharray="8 7" strokeLinecap="round" />
            </svg>

            <div
                className="relative mx-auto max-w-7xl px-5 pb-10 pt-10 sm:px-8 sm:pt-14 lg:flex lg:min-h-[calc(89vh-44px)] lg:flex-col lg:justify-center lg:px-10 lg:pb-12 lg:pt-12"
                onMouseEnter={() => setPaused(true)}
                onMouseLeave={() => setPaused(false)}
                onFocus={() => setPaused(true)}
                onBlur={() => setPaused(false)}
            >
                <div className="grid" aria-live={paused ? "polite" : "off"}>
                    {SLIDES.map((slide, i) => (
                        <Slide key={slide.id} slide={slide} active={i === current} index={i} />
                    ))}
                </div>

                {/* ---------- CONTROLS ---------- */}
                <div className="mt-8 flex items-center justify-between gap-4 lg:mt-10">
                    <div className="flex items-center gap-2">
                        {SLIDES.map((slide, i) => (
                            <button
                                key={slide.id}
                                type="button"
                                onClick={() => goTo(i)}
                                aria-label={`Go to hero slide ${i + 1}`}
                                aria-current={i === current}
                                className="group relative h-2.5 overflow-hidden rounded-full bg-slate-200 transition-all duration-500"
                                style={{ width: i === current ? 44 : 10 }}
                            >
                                {i === current && (
                                    <span
                                        key={`${current}-${paused}`}
                                        className="absolute inset-y-0 left-0 rounded-full bg-red-600"
                                        style={{
                                            width: paused || reducedMotion ? "100%" : undefined,
                                            animation: paused || reducedMotion ? "none" : `heroProgress ${AUTOPLAY_MS}ms linear forwards`,
                                        }}
                                    />
                                )}
                            </button>
                        ))}
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => goTo(current - 1)}
                            aria-label="Previous slide"
                            className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-800 transition-all duration-300 hover:border-red-600 hover:bg-red-600 hover:text-white"
                        >
                            <ChevronLeft className="h-5 w-5" />
                        </button>
                        <button
                            type="button"
                            onClick={() => goTo(current + 1)}
                            aria-label="Next slide"
                            className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-800 transition-all duration-300 hover:border-red-600 hover:bg-red-600 hover:text-white"
                        >
                            <ChevronRight className="h-5 w-5" />
                        </button>
                    </div>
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
                @keyframes heroProgress { from { width: 0%; } to { width: 100%; } }
                @keyframes heroTicker { from { transform: translateX(0); } to { transform: translateX(-50%); } }
                .hero-ticker-track { animation: heroTicker 35s linear infinite; will-change: transform; }
                .hero-ticker-track:hover { animation-play-state: paused; }
                @media (prefers-reduced-motion: reduce) {
                    .hero-ticker-track { animation: none; }
                }
            `}</style>
        </section>
    );
}

export default HeroSection;
