import SectionTitle from "../common/SectionTitle";
import { Link } from "react-router-dom";
import CampusExplorer from "./CampusExplorer";

/* END-TO-END TECHNOLOGY AND FUTURE LEARNING ECOSYSTEM
   The town shows the four stages at a glance; the list under it names every
   service. Zooming into the town is an extra on desktop, never the only way in. */
const EARLY = { title: "Early Education", items: ["Montessori STEM Curriculum", "Teacher Capacity Building Programs", "Mont Lab Infrastructure"] };
const SCHOOL = {
    title: "Primary & Secondary",
    items: ["Educational Kits", "Workshops", "Bootcamps", "Self Learning Curriculums"],
    groups: [
        { title: "STEM", items: ["Science Lab", "STEM Lab", "Composite Skill Labs", "Innovation Labs", "Yearlong Curriculums", "STEM Kits", "MY STEM BOX", "STEM Books", "STEM LMS"] },
        { title: "Engineering", items: ["Maker Space", "Space Lab", "Robotics & AI Lab", "3D Printing Lab", "Yearlong Curriculum", "Engineering Books", "Engineering LMS"] },
    ],
};
const HIGHER = { title: "Higher Institutes", items: ["Industrial Trainings", "Internship & Placement Support in STEM"] };
const TEACHERS = { title: "Teachers", items: ["Teachers Capacity Building Program"] };

const STAGES = [
    { id: "early", ...EARLY },
    { id: "school", ...SCHOOL },
    { id: "higher", ...HIGHER },
    { id: "teachers", ...TEACHERS },
];

function Hub() {
    return (
        <div className="flex aspect-square w-[150px] flex-col items-center justify-center rounded-full bg-white text-center shadow-xl ring-[5px] ring-red-600">
            <img src="/Stemsage_Logo.png" alt="STEMSAGE" className="h-12 w-12 object-contain" />
            <span className="mt-1 text-base font-extrabold tracking-tight text-slate-900">STEMSAGE</span>
            <span className="text-[7.5px] font-bold uppercase tracking-[0.1em] text-red-600">Learning Ecosystem</span>
        </div>
    );
}

const Names = ({ items }) => (
    <ul className="grid grid-cols-2 gap-x-6 gap-y-3 text-[15px] font-medium leading-snug text-slate-700 sm:text-base lg:grid-cols-4">
        {items.map((t) => <li key={t} className={items.length < 3 ? "lg:col-span-2" : ""}>{t}</li>)}
    </ul>
);

/* One row per stage: its name on the left, its services in the same four columns throughout. */
function StageList() {
    return (
        <div className="mx-auto max-w-7xl px-5 pb-8 pt-6 sm:px-8 sm:pb-12">
            {STAGES.map((s, i) => (
                <div key={s.id} id={`stage-${s.id}`} className="grid scroll-mt-20 gap-x-10 gap-y-5 border-t border-slate-300 py-8 lg:grid-cols-[270px_1fr] lg:py-9">
                    <h3 className="flex items-center gap-3 self-start text-xl font-extrabold leading-6 tracking-tight text-slate-900">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-600 text-sm font-extrabold text-white">{i + 1}</span>
                        {s.title}
                    </h3>
                    <div className="space-y-7 lg:pt-0.5">
                        {s.groups ? [{ title: "For every school", items: s.items }, ...s.groups].map((g) => (
                            <div key={g.title}>
                                <p className="mb-3 text-sm font-bold text-red-600">{g.title}</p>
                                <Names items={g.items} />
                            </div>
                        )) : <Names items={s.items} />}
                    </div>
                </div>
            ))}
        </div>
    );
}

function EnquireBand() {
    return (
        <div className="bg-navy-900">
            <div className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between lg:py-12">
                <p className="text-balance text-xl font-bold leading-snug tracking-tight text-white sm:text-2xl">
                    Tell us which stage you teach, and we will suggest where to start.
                </p>
                <Link to="/contact" className="shrink-0 rounded-lg bg-red-600 px-8 py-3.5 text-base font-bold text-white transition-colors hover:bg-red-700">Enquire now</Link>
            </div>
        </div>
    );
}

function LearningEcosystem() {
    return (
        <section className="bg-white">
            <CampusExplorer
                stages={STAGES} hub={<Hub />}
                heading={<SectionTitle before="End-To-End Technology and" red="Future Learning Ecosystem" text="From the first classroom to the first job, STEMSAGE supports every stage of learning." />}
            />
            <StageList />
            <EnquireBand />
        </section>
    );
}

export default LearningEcosystem;
