import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DemoBand from "../components/common/DemoBand";
import Footer from "../components/common/Footer";
import PageTop from "../components/common/PageTop";
import ProductCard from "../components/common/ProductCard";
import SectionTitle from "../components/common/SectionTitle";
import { titleKey } from "../data/catalog";
import { COURSE_GROUPS } from "../data/navigation";
import { useCatalog } from "../hooks/useCatalog";
import { getCourses } from "../services/courseService";

function Courses() {
    const [courses, setCourses] = useState([]);
    const main = useCatalog().items.filter((p) => p.course);

    // courses added in the admin panel
    useEffect(() => {
        let live = true;
        getCourses().then((rows) => { if (live && rows) setCourses(rows); }).catch(() => {});
        return () => { live = false; };
    }, []);
    const known = new Set(main.map((p) => titleKey(p.title)));
    const more = courses.filter((c) => !known.has(titleKey(c.title)));

    return (
        <main className="overflow-x-hidden bg-white">
            <PageTop before="Our" red="Courses" text="Hands-on robotics, electronics and coding programs, taught on your campus or online." />

            <section className="band-y bg-white">
                <div className="band-x">
                    <SectionTitle align="left" before="Main" red="Programs" />
                    <div className="band-gap grid gap-6 lg:gap-8 lg:grid-cols-2">{main.map((p) => <ProductCard key={p.slug} product={p} />)}</div>
                </div>
            </section>

            {more.length > 0 && (
                <section className="band-y bg-white pt-0!">
                    <div className="band-x">
                        <SectionTitle align="left" before="More" red="Courses" />
                        <ul className="band-gap grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {more.map((c) => (
                                <li key={c._id ?? c.title} className="flex flex-col items-start rounded-2xl border-2 border-slate-300 bg-white p-6 sm:p-7">
                                    <h3 className="text-2xl font-extrabold leading-tight tracking-tight">{c.title}</h3>
                                    {[c.level, c.duration, c.mode].some(Boolean) && <p className="mt-2 text-[15px] font-semibold text-red-600">{[c.level, c.duration, c.mode].filter(Boolean).join(", ")}</p>}
                                    <p className="mb-6 mt-3 text-base leading-relaxed text-slate-600">{c.description}</p>
                                    <Link to="/contact" state={{ course: c.title }} className="btn btn-line btn-sm mt-auto">Enquire Now</Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>
            )}

            <section className="band-y bg-mist">
                <div className="band-x">
                    <SectionTitle align="left" before="Short Courses" red="and Workshops" text="Choose one and tell us about your students. We will reply with the details and dates." />
                    <div className="band-gap grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {COURSE_GROUPS.slice(1).map((g) => (
                            <div key={g.title} className="rounded-2xl border-2 border-slate-300 bg-white p-6">
                                <h3 className="text-xl font-extrabold tracking-tight">{g.title}</h3>
                                <ul className="mt-3">
                                    {g.links.map((l) => <li key={l.label}><Link to={l.to} state={l.state} className="block py-2 text-lg font-medium leading-snug text-slate-700 underline decoration-slate-400 underline-offset-4 hover:text-red-600 hover:decoration-red-600">{l.label}</Link></li>)}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <DemoBand title="Want to see a class in action?" topic="Curriculums and Workshops" />
            <Footer />
        </main>
    );
}

export default Courses;
