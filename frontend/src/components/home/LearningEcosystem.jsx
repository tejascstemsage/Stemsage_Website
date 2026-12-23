import { Link } from "react-router-dom";
import CampusExplorer from "./CampusExplorer";

/* END-TO-END TECHNOLOGY AND FUTURE LEARNING ECOSYSTEM
   The town shows the four stages at a glance; the list under it names every
   service. Zooming into the town is an extra on desktop, never the only way in. */
const EARLY = { title: "Early Education", items: ["Montessori STEM Curriculum", "Teacher Capacity Building Programs", "Mont Lab Infra"] };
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
    <ul className="space-y-2 text-[15px] leading-snug text-slate-700">{items.map((t) => <li key={t}>{t}</li>)}</ul>
);

function StageList() {
    return (
        <div className="mx-auto max-w-7xl px-5 pb-16 pt-4 sm:px-8 sm:pb-24">
            <div className="grid gap-x-10 gap-y-12 lg:grid-cols-[1fr_2.5fr_1fr_1fr]">
                {STAGES.map((s, i) => (
                    <div key={s.id} id={`stage-${s.id}`} className="scroll-mt-24 border-t-2 border-slate-900 pt-5">
                        <h3 className="mb-4 flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-slate-900">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-red-600 text-xs font-extrabold text-white">{i + 1}</span>
                            {s.title}
                        </h3>
                        {s.groups ? (
                            <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3">
                                <div className="col-span-2 sm:col-span-1"><h4 className="mb-3 text-sm font-bold text-red-600">For every school</h4><Names items={s.items} /></div>
                                {s.groups.map((g) => (
                                    <div key={g.title}><h4 className="mb-3 text-sm font-bold text-red-600">{g.title}</h4><Names items={g.items} /></div>
                                ))}
                            </div>
                        ) : <Names items={s.items} />}
                    </div>
                ))}
            </div>
            <div className="mt-12 flex justify-center">
                <Link to="/contact" className="rounded-lg bg-red-600 px-8 py-3.5 text-base font-bold text-white transition-colors hover:bg-red-700">Enquire now</Link>
            </div>
        </div>
    );
}

function LearningEcosystem() {
    return (
        <section className="bg-white">
            <CampusExplorer
                stages={STAGES} hub={<Hub />}
                title={<>End-To-End Technology and <span className="text-red-600">Future Learning Ecosystem</span></>}
                subtitle="From the first classroom to the first job, STEMSAGE supports every stage of learning."
            />
            <StageList />
        </section>
    );
}

export default LearningEcosystem;
