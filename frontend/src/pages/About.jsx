import { Link } from "react-router-dom";
import Footer from "../components/common/Footer";
import SectionTitle from "../components/common/SectionTitle";

/* Dates come from the event folders in the STEMSAGE Drive and the company registration. */
const JOURNEY = [
    { when: "December 2021", what: "Robotics workshop at Mukeshbhai R. Patel Military School" },
    { when: "June 2022", what: "Atal Tinkering Lab summer camp at R. C. Patel Secondary School, Shirpur" },
    { when: "May 2024", what: "STEMSAGE Techworld LLP is registered as a company" },
    { when: "August 2026", what: "Teacher training and lab orientation for schools in Shirpur" },
];

const VALUES = [
    { title: "Hands-On Learning", text: "People learn by doing. Our programs are planned around making things, testing them and understanding why they work." },
    { title: "Open to Everyone", text: "Good STEM education should not depend on where you live. Our kits and workshops are made to be affordable and easy to start with." },
    { title: "Always Improving", text: "Technology keeps changing, so we keep building new kits, new lessons and new ways to teach them." },
];

const LEADERS = [
    { name: "Prathamesh Mali", role: "Co-Founder and CEO", photo: "prathamesh-mali" },
    { name: "Harshal Sonawane", role: "Co-Founder and CMO", photo: "harshal-sonawane" },
    { name: "Mandar Patil", role: "Chief Operating Officer", photo: "mandar-patil" },
];
const TEAM = [
    { name: "Chaitanya Patil", role: "Product Development" },
    { name: "Anurag Jamadar", role: "Graphic Design" },
];

function About() {
    return (
        <main className="overflow-x-hidden bg-white">
            <section className="band-y bg-mist">
                <div className="band-x grid items-center gap-x-16 gap-y-10 lg:grid-cols-[1fr_1.1fr]">
                    <SectionTitle as="h1" align="left" before="We Help Students" red="Build What They Learn"
                        text="STEMSAGE is an education and technology company. We help students think, create, build and solve real problems through STEM, robotics and AI." />
                    <img src="/images/about/mentor.webp" width="1300" height="810" alt="A mentor talks with students about the circuit they are building" className="aspect-[8/5] w-full rounded-2xl object-cover" />
                </div>
            </section>

            <section className="band-y bg-white">
                <div className="band-x">
                    <div className="grid gap-x-16 gap-y-6 lg:grid-cols-[1fr_1.6fr]">
                        <SectionTitle align="left" before="Our" red="Story" />
                        <div className="space-y-5 text-lg leading-relaxed text-slate-600">
                            <p className="text-pretty text-2xl font-bold leading-snug tracking-tight text-slate-900">We started STEMSAGE to close the gap between what students read in class and what they can actually make.</p>
                            <p>We began with robotics and electronics workshops in schools. Today we set up labs, make our own kits, write yearlong curriculums and train teachers, so schools and colleges can run hands-on STEM learning from the early years to industry training.</p>
                        </div>
                    </div>
                    <ol className="band-gap grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
                        {JOURNEY.map((j) => (
                            <li key={j.when} className="border-t-2 border-slate-900 pt-5">
                                <p className="text-xl font-extrabold tracking-tight text-red-600">{j.when}</p>
                                <p className="mt-2 text-pretty text-base font-medium leading-relaxed text-slate-700">{j.what}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            <section className="band-y bg-navy-900">
                <div className="band-x grid gap-x-16 gap-y-6 lg:grid-cols-[1fr_2.4fr]">
                    <SectionTitle onDark align="left" before="Our" red="Vision" />
                    <p className="text-pretty text-[26px] font-bold leading-snug tracking-tight text-white sm:text-4xl sm:leading-[1.25]">Every student, whatever their background, should have the tools and the knowledge to build their own ideas.</p>
                </div>
            </section>

            <section className="band-y bg-white">
                <div className="band-x">
                    <SectionTitle align="left" before="What We" red="Believe In" />
                    <ul className="band-gap grid gap-x-12 gap-y-9 md:grid-cols-3">
                        {VALUES.map((v) => (
                            <li key={v.title} className="border-t-2 border-slate-900 pt-5">
                                <h3 className="text-2xl font-extrabold tracking-tight">{v.title}</h3>
                                <p className="mt-3 text-base leading-relaxed text-slate-600 sm:text-lg">{v.text}</p>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            <section className="band-y bg-mist">
                <div className="band-x">
                    <SectionTitle align="left" before="The People" red="Behind STEMSAGE" />
                    <ul className="band-gap grid gap-x-8 gap-y-6 sm:grid-cols-3">
                        {LEADERS.map((p) => (
                            <li key={p.name} className="flex items-center gap-5 sm:block">
                                <img src={`/images/about/${p.photo}.webp`} width="800" height="880" loading="lazy" alt={p.name} className="aspect-[10/11] w-32 shrink-0 rounded-2xl object-cover object-top sm:w-full" />
                                <div className="sm:mt-5">
                                    <h3 className="text-xl font-extrabold tracking-tight lg:text-2xl">{p.name}</h3>
                                    <p className="mt-1 text-base font-semibold text-red-600">{p.role}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                    <ul className="mt-10 grid gap-x-8 border-t border-slate-300 sm:grid-cols-3">
                        {TEAM.map((p) => (
                            <li key={p.name} className="pt-6">
                                <h3 className="text-xl font-extrabold tracking-tight">{p.name}</h3>
                                <p className="mt-1 text-base font-semibold text-slate-600">{p.role}</p>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            <section className="bg-white py-14 lg:py-16">
                <div className="band-x flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
                    <h2 className="text-balance text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">Want to see how we teach?</h2>
                    <div className="flex flex-wrap gap-3 sm:gap-4">
                        <Link to="/#book-demo" className="btn btn-red">Book a Demo</Link>
                        <Link to="/contact" className="btn btn-line">Contact Us</Link>
                    </div>
                </div>
            </section>
            <Footer />
        </main>
    );
}

export default About;
