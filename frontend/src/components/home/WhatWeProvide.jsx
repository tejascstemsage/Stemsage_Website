import SectionTitle from "../common/SectionTitle";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useServices } from "../../hooks/useContent";

/* ============================================================
   WHAT WE PROVIDE — big feature tile (bento) + 6 photo tiles
   that act as the selector. Auto-advances; hover/click to pick.
   Photos: /public/images/services/
   ============================================================ */

const STEP_MS = 5000;

function WhatWeProvide() {
    const services = useServices().slice(0, 6); // the layout holds six tiles
    const count = services.length;
    const [chosen, setActive] = useState(0);
    const active = Math.min(chosen, Math.max(0, count - 1));
    const [paused, setPaused] = useState(false);
    const [reduced] = useState(
        () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    );

    useEffect(() => {
        if (paused || reduced || count < 2) return;
        const t = setTimeout(() => setActive((active + 1) % count), STEP_MS);
        return () => clearTimeout(t);
    }, [active, count, paused, reduced]);

    const s = services[active];
    if (!s) return null;

    return (
        <section className="band-y relative overflow-hidden bg-mist">
            <div className="band-x relative">
                {/* Heading */}
                <SectionTitle before="What We" red="Provide"
                    text="From foundational education to advanced engineering, STEMSAGE integrates learning infrastructure, practical curriculums, technology products, and industry-oriented training to empower learners at every stage." />

                <div
                    className="band-gap grid gap-3 sm:gap-4 lg:grid-cols-[1.35fr_1fr]"
                    onMouseEnter={() => setPaused(true)}
                    onMouseLeave={() => setPaused(false)}
                >
                    {/* ---------- BIG FEATURE TILE ---------- */}
                    <article className="relative min-h-[420px] overflow-hidden rounded-[1.75rem] bg-slate-900 shadow-2xl shadow-slate-900/15 sm:min-h-[460px]">
                        {services.map((sv, i) => (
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

                            <h3 className="text-2xl font-extrabold tracking-tight sm:text-4xl" style={{ color: "#fff" }}>{s.title}</h3>
                            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">{s.description}</p>
                            <Link
                                to={s.link}
                                className="btn btn-red mt-6"
                            >
                                {s.label}
                            </Link>
                        </div>
                    </article>

                    {/* ---------- 6 PHOTO TILES (selector) ---------- */}
                    <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-2">
                        {services.map((sv, i) => {
                            const on = active === i;
                            return (
                                <li key={sv.id}>
                                    <button
                                        type="button"
                                        onClick={() => setActive(i)}
                                        onMouseEnter={() => setActive(i)}
                                        aria-pressed={on}
                                        className={`group relative block aspect-[4/3] w-full overflow-hidden rounded-2xl text-left outline-none ring-red-600 ring-offset-2 ring-offset-mist transition-all duration-300 focus-visible:ring-2 lg:aspect-auto lg:h-full lg:min-h-[148px] ${on ? "ring-2 shadow-xl" : "shadow-md hover:shadow-lg"}`}
                                    >
                                        <img
                                            src={sv.picture.small}
                                            alt=""
                                            loading="lazy"
                                            className={`absolute inset-0 h-full w-full object-cover transition-all duration-500 ${on ? "scale-105" : "scale-100 saturate-[0.6]"}`}
                                            style={{ objectPosition: sv.position }}
                                        />
                                        <div className={`absolute inset-0 transition-colors duration-300 ${on ? "bg-slate-900/45" : "bg-slate-900/60 group-hover:bg-slate-900/50"}`} />
                                        <div className="absolute inset-0 flex flex-col justify-end p-3 sm:p-4">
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
