import { Link } from "react-router-dom";
import SectionTitle from "../common/SectionTitle";

/* The biggest number leads, beside a real session photo; the rest follow in one line.
   Change a number here and it changes on the page. */
const LEAD = { stat: "50,000+", label: "students trained" };
const REST = [
    { stat: "20+", label: "schools empowered" },
    { stat: "200+", label: "teachers trained" },
    { stat: "30+", label: "workshops conducted" },
    { stat: "10+", label: "cities covered" },
];

function StemsageImpact() {
    return (
        <section className="band-y overflow-hidden bg-white">
            <div className="band-x">
                <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_1.05fr] lg:items-stretch">
                    <div className="flex min-w-0 flex-col justify-between gap-y-9">
                        <SectionTitle align="left" before="A Growing Network of" red="Ideas, Innovation & Impact" after="Across the Nation" />
                        <p>
                            <span className="block text-[min(84px,21.5vw)] font-extrabold leading-[0.85] tracking-[-0.055em] text-red-600 sm:text-[132px] lg:text-[112px] xl:text-[152px]">{LEAD.stat}</span>
                            <span className="mt-6 block text-xl font-bold tracking-tight text-slate-900 sm:mt-8 sm:text-2xl">{LEAD.label}</span>
                        </p>
                    </div>
                    <img src="/images/impact/students.webp" width="1400" height="840" loading="lazy" alt="A full room of students at a STEMSAGE summer camp"
                        className="aspect-[5/3] w-full rounded-2xl object-cover lg:aspect-auto lg:h-full lg:min-h-[400px]" />
                </div>

                <ul className="band-gap grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4 border-t-2 border-slate-900 pt-8 lg:grid-cols-[repeat(4,1fr)_auto] lg:items-start">
                    {REST.map((r) => (
                        <li key={r.label}>
                            <span className="block text-5xl font-extrabold leading-none tracking-[-0.04em] text-slate-900 sm:text-6xl">{r.stat}</span>
                            <span className="mt-2.5 block text-base font-semibold text-slate-600">{r.label}</span>
                        </li>
                    ))}
                    <li className="col-span-2 sm:col-span-4 lg:col-span-1 lg:pt-3">
                        <Link to="/#book-demo" className="inline-block rounded-lg bg-red-600 px-6 py-4 text-base sm:px-8 font-bold text-white transition-colors hover:bg-red-700">Bring STEMSAGE to Your School</Link>
                    </li>
                </ul>
            </div>
        </section>
    );
}

export default StemsageImpact;
