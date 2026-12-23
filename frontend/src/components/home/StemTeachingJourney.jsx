import { Link } from "react-router-dom";
import SectionTitle from "../common/SectionTitle";

/* Three steps that climb from left to right on desktop, with the title resting
   on them. Photos: STEMSAGE teacher training sessions. */
const STEPS = [
    {
        title: "Get Trained", photo: "train", alt: "STEMSAGE trainer leading a session for teachers", position: "72% 40%", height: "lg:h-[280px]",
        text: "Hands-on sessions that build your confidence with hardware and robotics tools.",
    },
    {
        title: "Practise With Kits", photo: "practise", alt: "Two teachers assembling a telescope kit", position: "52% 40%", height: "lg:h-[430px]",
        text: "Build every project yourself first, using the training kits and step-by-step manuals.",
    },
    {
        title: "Teach With Support", photo: "teach", alt: "A teacher demonstrating a model to her colleagues", position: "72% 50%", height: "lg:h-[580px]",
        text: "Take structured lesson plans and teacher guides to class, with a mentor to help you.",
    },
];

function StemTeachingJourney() {
    return (
        <section className="overflow-hidden bg-white px-5 py-16 sm:px-8 sm:py-24">
            <div className="relative mx-auto max-w-7xl">
                <div className="lg:absolute lg:left-0 lg:top-0 lg:w-[64%]">
                    <SectionTitle align="left" before="Start Your" red="STEM Teaching Journey" />
                    <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg lg:w-[46%]">
                        Bring robotics, coding and hands-on learning into your classroom, one step at a time.
                    </p>
                </div>

                <ol className="mt-10 grid gap-x-8 gap-y-10 sm:mt-12 lg:mt-0 lg:grid-cols-3 lg:items-end">
                    {STEPS.map((s, i) => (
                        <li key={s.title} className="sm:grid sm:grid-cols-2 sm:items-center sm:gap-8 lg:block">
                            <img src={`/images/teaching/${s.photo}.webp`} alt={s.alt} loading="lazy" style={{ objectPosition: s.position }}
                                className={`aspect-[4/3] w-full rounded-2xl object-cover lg:aspect-auto ${s.height}`} />
                            <div className="lg:min-h-[132px]">
                                <h3 className="mt-5 flex items-center gap-3 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-600 text-sm font-extrabold text-white">{i + 1}</span>
                                    {s.title}
                                </h3>
                                <p className="mt-3 text-base leading-relaxed text-slate-600">{s.text}</p>
                            </div>
                        </li>
                    ))}
                </ol>

                <div className="mt-10 lg:mt-12">
                    <Link to="/#book-demo" state={{ topic: "Teacher Capacity Building" }}
                        className="inline-block rounded-lg bg-red-600 px-8 py-4 text-base font-bold text-white transition-colors hover:bg-red-700">
                        Plan a Teacher Training
                    </Link>
                </div>
            </div>
        </section>
    );
}

export default StemTeachingJourney;
