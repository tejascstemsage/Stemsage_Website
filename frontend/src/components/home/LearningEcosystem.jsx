import { useEffect, useRef, useState } from "react";
import {
    Atom, BadgeCheck, Blocks, Bookmark, BookOpen, Boxes, Briefcase, Bot, CalendarRange, Cog, Combine,
    Factory, FlaskConical, GraduationCap, Hammer, Laptop, Lightbulb, MonitorPlay, Package, Presentation,
    Printer, Puzzle, Rocket, School, Shapes, Sparkles, Tent, Users, Wrench,
} from "lucide-react";

/* Small icon for each topic (falls back to Sparkles). */
const ITEM_ICONS = {
    "Montessori STEM Curriculum": Shapes, "Teacher Capacity Building Programs": Users, "Mont Lab Infra": Puzzle,
    "Educational Kits": Package, "Workshops": Hammer, "Bootcamps": Tent, "Self Learning Curriculums": MonitorPlay,
    "Science Lab": FlaskConical, "STEM Lab": Atom, "Composite Skill Labs": Combine, "Innovation Labs": Lightbulb,
    "Yearlong Curriculums": CalendarRange, "STEM Kits": Boxes, "MY STEM BOX": Package, "STEM Books": BookOpen, "STEM LMS": Laptop,
    "Maker Space": Wrench, "Space Lab": Rocket, "Robotics & AI Lab": Bot, "3D Printing Lab": Printer,
    "Yearlong Curriculum": CalendarRange, "Engineering Books": Bookmark, "Engineering LMS": Laptop,
    "Industrial Trainings": Factory, "Internship & Placement Support in STEM": Briefcase,
    "Teachers Capacity Building Program": BadgeCheck,
};

/* ============================================================
   END-TO-END TECHNOLOGY AND FUTURE LEARNING ECOSYSTEM
   A mind map: STEMSAGE hub -> Early Education, Primary & Secondary
   (STEM + Engineering + common programs), Higher Institutes, Teachers.
   Edit the lists below; positions are in a 1240 x 700 canvas.
   ============================================================ */
const BRANCHES = {
    early: {
        title: "Early Education",
        icon: Blocks,
        color: "#E4472B",
        items: ["Montessori STEM Curriculum", "Teacher Capacity Building Programs", "Mont Lab Infra"],
    },
    school: {
        title: "Primary & Secondary",
        icon: School,
        color: "#0F1B3D",
        items: ["Educational Kits", "Workshops", "Bootcamps", "Self Learning Curriculums"],
    },
    stem: {
        title: "STEM",
        icon: FlaskConical,
        color: "#16A34A",
        items: ["Science Lab", "STEM Lab", "Composite Skill Labs", "Innovation Labs", "Yearlong Curriculums", "STEM Kits", "MY STEM BOX", "STEM Books", "STEM LMS"],
    },
    eng: {
        title: "Engineering",
        icon: Cog,
        color: "#7C3AED",
        items: ["Maker Space", "Space Lab", "Robotics & AI Lab", "3D Printing Lab", "Yearlong Curriculum", "Engineering Books", "Engineering LMS"],
    },
    higher: {
        title: "Higher Institutes",
        icon: GraduationCap,
        color: "#2563EB",
        items: ["Industrial Trainings", "Internship & Placement Support in STEM"],
    },
    teachers: {
        title: "Teachers",
        icon: Presentation,
        color: "#D97706",
        items: ["Teachers Capacity Building Program"],
    },
};

/* ---------- Desktop canvas layout (1240 x 780): STEMSAGE in the centre ---------- */
const W = 1240;
const H = 760;
const HUB = { x: 620, y: 330 };
/* Pills hug their inner edge: left-side pills end at x, right-side pills start at x. */
const PILLS = {
    early: { x: 400, y: 70 },
    teachers: { x: 400, y: 330 },
    stem: { x: 400, y: 590 },
    higher: { x: 840, y: 70, right: true },
    school: { x: 840, y: 330, right: true },
    eng: { x: 840, y: 590, right: true },
};
const CHIPS = {
    early: { x: 30, y: 112, w: 370 },
    teachers: { x: 30, y: 372, w: 370 },
    stem: { x: 0, y: 632, w: 400 },
    higher: { x: 840, y: 112, w: 370, right: true },
    school: { x: 840, y: 372, w: 370, right: true },
    eng: { x: 840, y: 632, w: 400, right: true },
};
const SUBTITLE = { stem: "Primary & Secondary", eng: "Primary & Secondary" };
const PATHS = [
    { id: "early", d: "M 545 255 C 500 160, 480 70, 400 70" },
    { id: "teachers", d: "M 515 330 L 400 330" },
    { id: "stem", d: "M 545 405 C 500 500, 480 590, 400 590" },
    { id: "higher", d: "M 695 255 C 740 160, 760 70, 840 70" },
    { id: "school", d: "M 725 330 L 840 330" },
    { id: "eng", d: "M 695 405 C 740 500, 760 590, 840 590" },
];
const pct = (v, total) => `${(v / total) * 100}%`;

function Pill({ id, active, onHover }) {
    const b = BRANCHES[id];
    const Icon = b.icon;
    const p = PILLS[id];
    return (
        <div
            className={`absolute -translate-y-1/2 ${p.right ? "" : "-translate-x-full"}`}
            style={{ left: pct(p.x, W), top: pct(p.y, H) }}
            onMouseEnter={() => onHover(id)}
            onMouseLeave={() => onHover(null)}
        >
            <div
                className={`flex items-center gap-2.5 rounded-2xl bg-white py-2 pl-2 pr-4 shadow-lg ring-1 ring-black/5 transition-all duration-300 ${active ? "-translate-y-1 shadow-xl" : ""}`}
            >
                <span
                    className="flex h-10 w-10 items-center justify-center rounded-xl text-white"
                    style={{ background: `linear-gradient(135deg, ${b.color}, ${b.color}cc)` }}
                >
                    <Icon className="h-5 w-5" />
                </span>
                <span className="whitespace-nowrap">
                    {SUBTITLE[id] && (
                        <span className="block text-[10px] font-bold uppercase leading-none tracking-[0.12em] text-slate-400">{SUBTITLE[id]}</span>
                    )}
                    <span className="block text-[15px] font-extrabold tracking-tight text-slate-900">{b.title}</span>
                </span>
            </div>
        </div>
    );
}

function Chips({ id, active, onHover }) {
    const b = BRANCHES[id];
    const c = CHIPS[id];
    return (
        <ul
            className={`absolute flex flex-wrap gap-1.5 ${c.right ? "justify-end" : ""}`}
            style={{ left: pct(c.x, W), top: pct(c.y, H), width: pct(c.w, W) }}
            onMouseEnter={() => onHover(id)}
            onMouseLeave={() => onHover(null)}
        >
            {b.items.map((item) => {
                const I = ITEM_ICONS[item] || Sparkles;
                return (
                    <li
                        key={item}
                        className="flex items-center gap-1.5 rounded-full border bg-white py-1 pl-1 pr-2.5 text-[12.5px] font-semibold text-slate-700 shadow-sm transition-colors duration-300"
                        style={{ borderColor: active ? b.color : "#E2E8F0", color: active ? b.color : undefined }}
                    >
                        <span className="flex h-5 w-5 items-center justify-center rounded-full" style={{ background: `${b.color}18`, color: b.color }}>
                            <I className="h-3 w-3" />
                        </span>
                        {item}
                    </li>
                );
            })}
        </ul>
    );
}

function MobileBranch({ id, children }) {
    const b = BRANCHES[id];
    const Icon = b.icon;
    return (
        <li className="relative pl-12">
            <span
                className="absolute left-0 top-0 flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-md"
                style={{ background: b.color }}
            >
                <Icon className="h-[18px] w-[18px]" />
            </span>
            <p className="pt-1.5 text-base font-extrabold text-slate-900">{b.title}</p>
            <ul className="mt-2 flex flex-wrap gap-1.5">
                {b.items.map((item) => {
                    const I = ITEM_ICONS[item] || Sparkles;
                    return (
                        <li key={item} className="flex items-center gap-1 rounded-full border border-slate-200 bg-white py-1 pl-1.5 pr-2.5 text-xs font-semibold text-slate-700">
                            <I className="h-3 w-3" style={{ color: b.color }} />
                            {item}
                        </li>
                    );
                })}
            </ul>
            {children}
        </li>
    );
}

function LearningEcosystem() {
    const [hover, setHover] = useState(null);
    const [visible, setVisible] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const el = ref.current;
        if (!el || typeof IntersectionObserver === "undefined") {
            setVisible(true);
            return;
        }
        const io = new IntersectionObserver(
            ([e]) => {
                if (e.isIntersecting) {
                    setVisible(true);
                    io.disconnect();
                }
            },
            { threshold: 0.2 }
        );
        io.observe(el);
        return () => io.disconnect();
    }, []);

    const isOn = (id) => hover === id || ((hover === "stem" || hover === "eng") && id === "school");
    const pathColor = (p) => {
        const owner = p.parent || p.id;
        return isOn(owner) ? BRANCHES[owner].color : "#94A3B8";
    };

    return (
        <section className="relative overflow-hidden border-b border-slate-100 bg-slate-50/60 px-5 py-16 sm:px-8 sm:py-24" ref={ref}>
            <div className="mx-auto max-w-7xl">
                {/* Heading */}
                <div className="mx-auto max-w-3xl text-center">
                    <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl">
                        End-To-End Technology and <span className="text-red-600">Future Learning Ecosystem</span>
                    </h2>
                    <div className="mx-auto mt-4 h-[3px] w-20 rounded-full bg-red-600" />
                    <p className="mt-5 text-base text-slate-600 sm:text-lg">
                        From the first classroom to the first job, STEMSAGE supports every stage of learning.
                    </p>
                </div>

                {/* ---------- DESKTOP MIND MAP ---------- */}
                <div
                    className={`relative mx-auto mt-8 hidden w-full max-w-[1240px] transition-opacity duration-1000 lg:block ${visible ? "opacity-100" : "opacity-0"}`}
                    style={{ aspectRatio: `${W} / ${H}` }}
                >
                    <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
                        {PATHS.map((p) => (
                            <path
                                key={p.id}
                                d={p.d}
                                fill="none"
                                stroke={pathColor(p)}
                                strokeWidth="2"
                                strokeDasharray="6 6"
                                strokeLinecap="round"
                                className="eco-flow"
                                style={{ transition: "stroke 300ms" }}
                            />
                        ))}
                    </svg>

                    {/* Hub */}
                    <div
                        className="absolute -translate-x-1/2 -translate-y-1/2"
                        style={{ left: pct(HUB.x, W), top: pct(HUB.y, H), width: pct(250, W) }}
                    >
                        <div className="relative aspect-square">
                            <span className="eco-pulse absolute inset-0 rounded-full bg-red-500/15" />
                            <div className="absolute inset-[8%] flex flex-col items-center justify-center rounded-full bg-white text-center shadow-2xl ring-[6px] ring-red-600">
                                <img src="/Stemsage_Logo.png" alt="STEMSAGE" className="h-16 w-16 object-contain" />
                                <span className="mt-1.5 text-lg font-extrabold tracking-tight text-slate-900">STEMSAGE</span>
                                <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-red-600">Learning Ecosystem</span>
                            </div>
                        </div>
                    </div>

                    {Object.keys(BRANCHES).map((id) => (
                        <Pill key={id} id={id} active={isOn(id)} onHover={setHover} />
                    ))}
                    {Object.keys(BRANCHES).map((id) => (
                        <Chips key={`c-${id}`} id={id} active={isOn(id)} onHover={setHover} />
                    ))}

                    <style>{`
                        @keyframes ecoFlow { to { stroke-dashoffset: -24; } }
                        .eco-flow { animation: ecoFlow 1.2s linear infinite; }
                        @keyframes ecoPulse { 0%,100% { transform: scale(1); opacity: .9 } 50% { transform: scale(1.12); opacity: .35 } }
                        .eco-pulse { animation: ecoPulse 3s ease-in-out infinite; }
                        @media (prefers-reduced-motion: reduce) { .eco-flow, .eco-pulse { animation: none; } }
                    `}</style>
                </div>

                {/* ---------- MOBILE / TABLET LIST ---------- */}
                <div className="mx-auto mt-10 max-w-2xl lg:hidden">
                    <div className="mb-6 flex items-center gap-3">
                        <img src="/Stemsage_Logo.png" alt="" className="h-10 w-10 rounded-full bg-white object-contain p-1 shadow ring-2 ring-red-600" />
                        <span className="text-lg font-extrabold text-slate-900">STEMSAGE Ecosystem</span>
                    </div>
                    <ol className="space-y-7 border-l-2 border-dashed border-slate-300 pl-5">
                        <MobileBranch id="early" />
                        <MobileBranch id="school">
                            <ul className="mt-5 space-y-5 border-l-2 border-dashed border-slate-200 pl-4">
                                <MobileBranch id="stem" />
                                <MobileBranch id="eng" />
                            </ul>
                        </MobileBranch>
                        <MobileBranch id="higher" />
                        <MobileBranch id="teachers" />
                    </ol>
                </div>
            </div>
        </section>
    );
}

export default LearningEcosystem;
