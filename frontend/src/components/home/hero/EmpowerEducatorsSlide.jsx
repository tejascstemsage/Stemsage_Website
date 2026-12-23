import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { DEMO_LINK, useReducedMotion } from "./heroShared";

/* Slide 4 — Empower Educators. Transform Education.
   Photos: /public/images/hero/educators/ (Teacher Training, Bhekrai Mata). */
const MAIN_PHOTOS = [
    { src: "/images/hero/educators/hands-on.webp", alt: "Teachers building science models in a STEAM lab", position: "50% 55%" },
    { src: "/images/hero/educators/build.webp", alt: "Two teachers assembling a telescope kit together", position: "50% 40%" },
];
const SIDE_PHOTOS = [
    { src: "/images/hero/educators/session.webp", alt: "STEMSAGE trainer demonstrating a circuit kit to teachers", position: "30% 45%" },
    { src: "/images/hero/educators/engaged.webp", alt: "Teachers attentive during a training session", position: "55% 40%" },
];
const TOPICS = ["AI", "STEM", "Robotics", "IoT", "Design Thinking", "Digital Literacy"];

const EXPLORE_LINK = "/services";
const STEP_MS = 1800;

export default function EmpowerEducatorsSlide() {
    const [topic, setTopic] = useState(0);
    const reducedMotion = useReducedMotion();
    const photo = Math.floor(topic / 3) % MAIN_PHOTOS.length;

    useEffect(() => {
        if (reducedMotion) return;
        const t = setTimeout(() => setTopic((a) => (a + 1) % TOPICS.length), STEP_MS);
        return () => clearTimeout(t);
    }, [topic, reducedMotion]);

    return (
        <div className="relative mx-auto grid max-w-7xl items-center gap-7 px-5 pb-12 pt-6 sm:px-8 sm:pt-8 lg:min-h-[calc(89vh-100px)] lg:grid-cols-[0.95fr_1.05fr] lg:gap-14 lg:px-10 lg:py-14">
            {/* ---------- TEXT ---------- */}
            <div>
                <h1 className="text-[2.4rem] font-extrabold uppercase leading-[1] tracking-tight text-slate-900 sm:text-6xl xl:text-[4.25rem]">
                    <span className="text-red-600">Empower</span> Educators.
                    <span className="block">
                        Transform <span className="text-red-600">Education.</span>
                    </span>
                </h1>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                    Empowering educators with hands-on training in AI, STEM, Robotics, IoT, Design Thinking, and
                    digital literacy to transform classroom learning.
                </p>

                <ul className="mt-6 flex flex-wrap gap-2" aria-label="Training areas">
                    {TOPICS.map((t, i) => (
                        <li
                            key={t}
                            className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-all duration-500 ${topic === i ? "border-slate-900 bg-slate-900 text-white shadow-md" : "border-slate-200 bg-white text-slate-700 shadow-sm"}`}
                        >
                            {t}
                        </li>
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

            {/* ---------- PHOTO COLLAGE ---------- */}
            <div className="relative mx-auto w-full max-w-[600px]">
                <div className="grid grid-cols-[1.55fr_1fr] gap-3 sm:gap-4">
                    {/* Main photo (crossfades) */}
                    <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-slate-200 shadow-2xl shadow-slate-900/15 ring-1 ring-black/5">
                        {MAIN_PHOTOS.map((p, i) => (
                            <img
                                key={p.src}
                                src={p.src}
                                alt={p.alt}
                                loading={i === 0 ? "eager" : "lazy"}
                                className={`absolute inset-0 h-full w-full object-cover transition-all duration-[1200ms] ease-out ${photo === i ? "scale-100 opacity-100" : "scale-105 opacity-0"}`}
                                style={{ objectPosition: p.position }}
                            />
                        ))}
                        <div className="absolute inset-x-0 top-0 h-1/3" style={{ background: "linear-gradient(to bottom, rgba(15,27,61,0.7), rgba(15,27,61,0))" }} />
                        <p className="absolute left-4 right-4 top-4 text-sm font-bold text-white sm:left-5 sm:top-5 sm:text-base">
                            Teachers learn by doing, not just watching
                        </p>
                    </div>

                    {/* Two stacked photos */}
                    <div className="grid grid-rows-2 gap-3 sm:gap-4">
                        {SIDE_PHOTOS.map((p) => (
                            <div key={p.src} className="overflow-hidden rounded-[1.5rem] bg-slate-200 shadow-xl shadow-slate-900/10 ring-1 ring-black/5">
                                <img src={p.src} alt={p.alt} loading="lazy" className="h-full w-full object-cover" style={{ objectPosition: p.position }} />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Floating stat card */}
                <div className="absolute -bottom-5 -left-3 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-2xl shadow-slate-900/20 ring-1 ring-black/5 sm:-left-6 sm:px-5 sm:py-4" style={{ animation: reducedMotion ? "none" : "eduFloat 5s ease-in-out infinite" }}>
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-red-600 text-lg font-extrabold text-white">✓</span>
                    <span>
                        <span className="block text-2xl font-extrabold leading-none text-slate-900 sm:text-3xl">200+</span>
                        <span className="mt-1 block text-xs font-semibold text-slate-500 sm:text-sm">Teachers trained</span>
                    </span>
                </div>
                <style>{`@keyframes eduFloat { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-8px) } }`}</style>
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
