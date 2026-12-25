import { Link } from "react-router-dom";
import DemoBand from "../components/common/DemoBand";
import Footer from "../components/common/Footer";
import PageTop from "../components/common/PageTop";
import { useServices } from "../hooks/useContent";

/* One wide row per service; the photo changes side from row to row. */
function Services() {
    const services = useServices();
    return (
        <main className="overflow-x-hidden bg-white">
            <PageTop before="Everything a School Needs" red="to Teach STEM" text="From the first Montessori activity to industry training, we bring the lab, the kits, the curriculum and the people who teach it." />

            <div className="band-x space-y-6 py-14 lg:space-y-8 lg:py-20">
                {services.map((s, i) => (
                    <section key={s.id} id={s.id} className="grid scroll-mt-24 overflow-hidden rounded-2xl border-2 border-slate-300 bg-white md:grid-cols-2">
                        <img src={s.image} alt="" loading={i ? "lazy" : "eager"} style={{ objectPosition: s.position }} className={`aspect-[8/5] h-full w-full object-cover md:aspect-auto ${i % 2 ? "md:order-2" : ""}`} />
                        <div className="self-center p-5 sm:p-8 lg:px-12 lg:py-11">
                            <h2 className="text-balance text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{s.title}</h2>
                            <p className="mt-4 text-pretty text-base leading-relaxed text-slate-600 sm:text-lg">{s.summary}</p>
                            {s.includes.length > 0 && <ul className="mt-6 grid grid-cols-2 gap-x-8 border-t border-slate-300 text-base font-semibold text-slate-800">
                                {s.includes.map((x) => <li key={x} className="border-b border-slate-200 py-2.5 leading-snug">{x}</li>)}
                            </ul>}
                            <div className="mt-7 flex flex-wrap gap-3 sm:gap-4">
                                <Link to="/#book-demo" state={{ topic: s.title }} className="btn btn-red">Book a Demo</Link>
                                {s.page && <Link to={s.page.to} className="btn btn-line">{s.page.label}</Link>}
                            </div>
                        </div>
                    </section>
                ))}
            </div>

            <div className="border-t border-slate-300"><DemoBand title="Not sure where to start?" /></div>
            <Footer />
        </main>
    );
}

export default Services;
