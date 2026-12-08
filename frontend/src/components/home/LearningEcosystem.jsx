import { useEffect, useRef, useState } from "react";
import {
    Blocks,
    Cog,
    FlaskConical,
    GraduationCap,
    Presentation,
    School,
} from "lucide-react";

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

/* ---------- Desktop canvas layout (1240 x 700) ---------- */
const W = 1240;
const H = 700;
const HUB = { x: 130, y: 350 };
const PILLS = {
    early: { x: 400, y: 95 },
    school: { x: 400, y: 350 },
    stem: { x: 720, y: 170 },
    eng: { x: 720, y: 520 },
    higher: { x: 400, y: 610 },
    teachers: { x: 130, y: 610 },
};
/* top-left of each chip group, and its width */
const CHIPS = {
    early: { x: 300, y: 135, w: 330 },
    school: { x: 300, y: 395, w: 225 },
    stem: { x: 830, y: 90, w: 400 },
    eng: { x: 830, y: 445, w: 400 },
    higher: { x: 520, y: 590, w: 300 },
    teachers: { x: 20, y: 650, w: 280 },
};
const PATHS = [
    { id: "early", d: `M ${HUB.x + 70} ${HUB.y - 30} C 260 200, 250 95, 300 95` },
    { id: "school", d: `M ${HUB.x + 80} ${HUB.y} L 300 350` },
    { id: "higher", d: `M ${HUB.x + 70} ${HUB.y + 30} C 260 520, 250 610, 300 610` },
    { id: "teachers", d: `M ${HUB.x} ${HUB.y + 80} L ${HUB.x} 585` },
    { id: "stem", d: `M 505 340 C 610 330, 580 170, 640 170` },
    { id: "eng", d: `M 505 360 C 610 370, 580 520, 640 520` },
    { id: "stem-chips", parent: "stem", d: `M 800 170 L 826 170` },
    { id: "eng-chips", parent: "eng", d: `M 800 520 L 826 520` },
];

const pct = (v, total) => `${(v / total) * 100}%`;

function Pill({ id, active, onHover }) {
    const b = BRANCHES[id];
    const Icon = b.icon;
    const p = PILLS[id];
    return (
        <div
            className="absolute -translate-x-1/2 -translate-y-1/2"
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
                <span className="whitespace-nowrap text-[15px] font-extrabold tracking-tight text-slate-900">
                    {b.title}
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
            className="absolute flex flex-wrap gap-1.5"
            style={{ left: pct(c.x, W), top: pct(c.y, H), width: pct(c.w, W) }}
            onMouseEnter={() => onHover(id)}
            onMouseLeave={() => onHover(null)}
        >
            {b.items.map((item) => (
                <li
                    key={item}
                    className="rounded-full border bg-white px-2.5 py-1 text-[12.5px] font-semibold text-slate-700 shadow-sm transition-colors duration-300"
                    style={{ borderColor: active ? b.color : "#E2E8F0", color: active ? b.color : undefined }}
                >
                    {item}
                </li>
            ))}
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
                {b.items.map((item) => (
                    <li key={item} className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700">
                        {item}
                    </li>
                ))}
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

    const isOn = (id) => hover === id || (hover === "school" && (id === "stem" || id === "eng"));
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
                        style={{ left: pct(HUB.x, W), top: pct(HUB.y, H), width: pct(170, W) }}
                    >
                        <div className="relative aspect-square">
                            <span className="eco-pulse absolute inset-0 rounded-full bg-red-500/15" />
                            <div className="absolute inset-[8%] flex flex-col items-center justify-center rounded-full bg-white text-center shadow-2xl ring-[6px] ring-red-600">
                                <img src="/Stemsage_Logo.png" alt="STEMSAGE" className="h-12 w-12 object-contain" />
                                <span className="mt-1 text-[13px] font-extrabold tracking-tight text-slate-900">STEMSAGE</span>
                                <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-red-600">Ecosystem</span>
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
