import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Footer from "../components/common/Footer";
import { SERVICES } from "../data/services";

function Services() {
    return (
        <main className="w-full bg-white font-sans text-slate-800">
            {/* ─── Top Background Banner ─── */}
            <div className="relative h-[280px] sm:h-[360px] md:h-[420px] w-full overflow-hidden bg-slate-900">
                <img
                    src="/images/services/lab-setup.webp"
                    alt="STEMSAGE Services Banner"
                    className="h-full w-full object-cover object-center opacity-85 blur-[1px]"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/60" />
            </div>

            {/* ─── Floating White Intro Box ─── */}
            <div className="relative z-10 mx-auto -mt-28 sm:-mt-36 md:-mt-48 max-w-4xl px-4 sm:px-6">
                <div className="bg-white border border-slate-200/90 shadow-xl px-6 py-10 sm:px-12 sm:py-14 md:px-16 text-center">
                    <h1 className="text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight text-slate-900 mb-6">
                        Our Services
                    </h1>
                    <p className="mx-auto max-w-3xl text-sm sm:text-base md:text-lg leading-relaxed text-slate-600 font-normal">
                        From foundational education to advanced engineering, STEMSAGE integrates learning
                        infrastructure, practical curriculums, technology products, and industry-oriented training to
                        empower learners at every stage.
                    </p>
                </div>
            </div>

            {/* ─── Service Cards Grid ─── */}
            <section className="mx-auto max-w-7xl px-5 sm:px-8 pt-16 sm:pt-24 pb-24">
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {SERVICES.map((sv, i) => {
                        const Icon = sv.icon;
                        return (
                            <article key={sv.id} id={sv.id} className="group flex scroll-mt-24 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-red-200 hover:shadow-xl">
                                <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                                    <img src={sv.image} alt={sv.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" style={{ objectPosition: sv.position }} />
                                    <span className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-xl bg-red-600 text-white shadow-lg">
                                        <Icon className="h-5 w-5" />
                                    </span>
                                    <span className="absolute right-4 top-4 rounded-full bg-white/90 px-2.5 py-1 text-xs font-extrabold text-slate-900">
                                        {String(i + 1).padStart(2, "0")}
                                    </span>
                                </div>
                                <div className="flex flex-1 flex-col p-6">
                                    <h2 className="text-xl font-extrabold tracking-tight text-slate-900">{sv.title}</h2>
                                    <p className="mt-3 flex-1 text-[15px] leading-relaxed text-slate-600">{sv.description}</p>
                                    <Link to={sv.link} className="group/btn mt-6 inline-flex w-max items-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-bold text-white transition-colors duration-300 hover:bg-red-700">
                                        {sv.cta}
                                        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
                                    </Link>
                                </div>
                            </article>
                        );
                    })}
                </div>
            </section>

            {/* Footer */}
            <Footer />
        </main>
    );
}

export default Services;

