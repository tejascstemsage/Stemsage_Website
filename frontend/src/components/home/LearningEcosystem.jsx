import { useSearchParams } from "react-router-dom";

/* ============================================================
   END-TO-END TECHNOLOGY AND FUTURE LEARNING ECOSYSTEM
   Brand colours only (navy + red), no icons.
   Two desktop layouts for review:  ?eco=a  orbit rings
                                    ?eco=b  branch cards (default)
   Mobile always uses the stacked list.
   ============================================================ */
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

const Chip = ({ children }) => (
    <li className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[13px] font-medium text-slate-700">{children}</li>
);
const Chips = ({ items, className = "" }) => (
    <ul className={`flex flex-wrap gap-1.5 ${className}`}>{items.map((t) => <Chip key={t}>{t}</Chip>)}</ul>
);
const GroupLabel = ({ children, right = false }) => (
    <p className={`mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500 ${right ? "justify-end" : ""}`}>
        <span className="h-1.5 w-1.5 bg-red-600" aria-hidden="true" />
        {children}
    </p>
);

function Hub({ size = "lg" }) {
    const big = size === "lg";
    return (
        <div className={`relative flex aspect-square flex-col items-center justify-center rounded-full bg-white text-center shadow-xl ring-[5px] ring-red-600 ${big ? "w-[170px]" : "w-[150px]"}`}>
            <img src="/Stemsage_Logo.png" alt="STEMSAGE" className={big ? "h-14 w-14 object-contain" : "h-12 w-12 object-contain"} />
            <span className="mt-1 text-base font-extrabold tracking-tight text-slate-900">STEMSAGE</span>
            <span className={`font-bold uppercase text-red-600 ${big ? "text-[9px] tracking-[0.14em]" : "text-[7.5px] tracking-[0.1em]"}`}>Learning Ecosystem</span>
        </div>
    );
}

/* ---------------- B · BRANCH CARDS ---------------- */
function StageCard({ no, stage }) {
    return (
        <article className="relative h-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="absolute left-0 top-6 h-8 w-[3px] bg-red-600" aria-hidden="true" />
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-red-600">0{no}</p>
            <h3 className="mt-1 text-xl font-extrabold tracking-tight text-slate-900">{stage.title}</h3>
            <Chips items={stage.items} className="mt-4" />
            {stage.groups && (
                <div className="mt-6 grid gap-6 border-t border-slate-100 pt-5 sm:grid-cols-2">
                    {stage.groups.map((g) => (
                        <div key={g.title}>
                            <GroupLabel>{g.title}</GroupLabel>
                            <Chips items={g.items} />
                        </div>
                    ))}
                </div>
            )}
        </article>
    );
}

function BranchCards() {
    return (
        <div className="mx-auto mt-14 hidden max-w-7xl lg:block">
            <div className="grid grid-cols-[1fr_220px_1.35fr]">
                <div className="grid grid-rows-2 gap-6">
                    <StageCard no={1} stage={EARLY} />
                    <StageCard no={3} stage={HIGHER} />
                </div>
                <div className="relative">
                    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                        {["M 0 25 C 30 25, 40 50, 50 50", "M 0 75 C 30 75, 40 50, 50 50", "M 100 50 L 50 50", "M 50 50 L 50 100"].map((d) => (
                            <path key={d} d={d} fill="none" stroke="#0F1B3D" strokeOpacity="0.35" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
                        ))}
                    </svg>
                    {[["0%", "25%"], ["0%", "75%"], ["100%", "50%"]].map(([x, y]) => (
                        <span key={x + y} className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 bg-red-600" style={{ left: x, top: y }} aria-hidden="true" />
                    ))}
                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"><Hub size="sm" /></div>
                </div>
                <StageCard no={2} stage={SCHOOL} />
            </div>
            <div className="grid grid-cols-[1fr_220px_1.35fr]"><span /><span className="mx-auto h-8 w-px bg-slate-900/35" /><span /></div>
            <div className="flex items-center justify-between gap-6 rounded-2xl bg-slate-900 px-8 py-5">
                <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-red-400">04 · Across every stage</p>
                    <h3 className="mt-1 text-xl font-extrabold tracking-tight" style={{ color: "#fff" }}>{TEACHERS.title}</h3>
                </div>
                <p className="rounded-full border border-white/20 px-4 py-1.5 text-sm font-medium text-white/90">{TEACHERS.items[0]}</p>
            </div>
        </div>
    );
}

/* ---------------- A · ORBIT RINGS ---------------- */
const W = 1240, H = 720, CX = 600, CY = 360, R1 = 128, R2 = 218;
const pct = (v, t) => `${(v / t) * 100}%`;
const rad = (d) => (d * Math.PI) / 180;
const onRing = (deg) => ({ x: CX + R2 * Math.cos(rad(deg)), y: CY + R2 * Math.sin(rad(deg)) });
const N_EARLY = onRing(-140), N_HIGHER = onRing(140), N_SCHOOL = onRing(0);

function RingPill({ p, no, label }) {
    return (
        <span className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-slate-900 px-4 py-2 text-sm font-extrabold tracking-tight text-white shadow-lg"
            style={{ left: pct(p.x, W), top: pct(p.y, H) }}>
            <span className="mr-2 text-red-400">0{no}</span>{label}
        </span>
    );
}
function Cluster({ x, y, w, label, items, right = false }) {
    return (
        <div className="absolute -translate-y-1/2" style={{ left: pct(x, W), top: pct(y, H), width: pct(w, W) }}>
            <GroupLabel right={right}>{label}</GroupLabel>
            <Chips items={items} className={right ? "justify-end" : ""} />
        </div>
    );
}

function OrbitRings() {
    const ringText = "TEACHERS CAPACITY BUILDING  •  SUPPORTS EVERY STAGE  •  FOR EVERY EDUCATOR  •  ";
    return (
        <div className="relative mx-auto mt-10 hidden w-full max-w-[1240px] lg:block" style={{ aspectRatio: `${W} / ${H}` }}>
            <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
                <defs>
                    <path id="eco-inner" d={`M ${CX - R1} ${CY} a ${R1} ${R1} 0 1 1 ${R1 * 2} 0 a ${R1} ${R1} 0 1 1 ${-R1 * 2} 0`} />
                </defs>
                <circle cx={CX} cy={CY} r={R2 + 60} fill="none" stroke="#0F1B3D" strokeOpacity="0.1" strokeDasharray="4 8" className="eco-spin-slow" style={{ transformOrigin: `${CX}px ${CY}px` }} />
                <circle cx={CX} cy={CY} r={R2} fill="none" stroke="#0F1B3D" strokeOpacity="0.2" strokeWidth="1.5" />
                <circle cx={CX} cy={CY} r={R1} fill="#C8250E" fillOpacity="0.05" stroke="#C8250E" strokeOpacity="0.3" strokeDasharray="2 6" />
                <g className="eco-spin" style={{ transformOrigin: `${CX}px ${CY}px` }}>
                    <text fontSize="11.5" fontWeight="800" fill="#C8250E">
                        <textPath href="#eco-inner" textLength={Math.floor(2 * Math.PI * R1) - 4} lengthAdjust="spacing">{ringText}</textPath>
                    </text>
                </g>
                <g fill="none" stroke="#0F1B3D" strokeOpacity="0.3" strokeWidth="1.5" strokeDasharray="5 5">
                    <path d={`M ${N_EARLY.x - 100} ${N_EARLY.y} L 345 ${N_EARLY.y}`} />
                    <path d={`M ${N_HIGHER.x - 100} ${N_HIGHER.y} L 345 ${N_HIGHER.y}`} />
                    <path d={`M ${N_SCHOOL.x + 110} ${N_SCHOOL.y} L 940 ${N_SCHOOL.y}`} />
                    <path d={`M ${N_SCHOOL.x + 40} ${N_SCHOOL.y - 20} C 880 280, 880 150, 940 140`} />
                    <path d={`M ${N_SCHOOL.x + 40} ${N_SCHOOL.y + 20} C 880 440, 880 570, 940 590`} />
                </g>
                {[N_EARLY, N_HIGHER, N_SCHOOL].map((p) => <circle key={p.x + p.y} cx={p.x} cy={p.y} r="5" fill="#C8250E" />)}
            </svg>

            <div className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: pct(CX, W), top: pct(CY, H) }}><Hub /></div>
            <RingPill p={N_EARLY} no={1} label={EARLY.title} />
            <RingPill p={N_SCHOOL} no={2} label={SCHOOL.title} />
            <RingPill p={N_HIGHER} no={3} label={HIGHER.title} />

            <Cluster x={0} y={N_EARLY.y} w={335} label="Early Education" items={EARLY.items} right />
            <Cluster x={0} y={N_HIGHER.y} w={335} label="Higher Institutes" items={HIGHER.items} right />
            <Cluster x={950} y={140} w={290} label="STEM" items={SCHOOL.groups[0].items} />
            <Cluster x={950} y={N_SCHOOL.y} w={290} label="All schools" items={SCHOOL.items} />
            <Cluster x={950} y={590} w={290} label="Engineering" items={SCHOOL.groups[1].items} />

            <style>{`
                @keyframes ecoSpin { to { transform: rotate(360deg); } }
                .eco-spin { animation: ecoSpin 40s linear infinite; }
                .eco-spin-slow { animation: ecoSpin 90s linear infinite reverse; }
                @media (prefers-reduced-motion: reduce) { .eco-spin, .eco-spin-slow { animation: none; } }
            `}</style>
        </div>
    );
}

/* ---------------- MOBILE (both variants) ---------------- */
function Block({ no, stage }) {
    return (
        <li className="relative pl-6">
            <span className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 bg-red-600" aria-hidden="true" />
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-red-600">0{no}</p>
            <h3 className="text-lg font-extrabold tracking-tight text-slate-900">{stage.title}</h3>
            <Chips items={stage.items} className="mt-3" />
            {stage.groups?.map((g) => (
                <div key={g.title} className="mt-4">
                    <GroupLabel>{g.title}</GroupLabel>
                    <Chips items={g.items} />
                </div>
            ))}
        </li>
    );
}
function MobileList() {
    return (
        <div className="mx-auto mt-10 max-w-2xl lg:hidden">
            <div className="mb-8 flex justify-center"><Hub size="sm" /></div>
            <ol className="space-y-8 border-l border-slate-300">
                <Block no={1} stage={EARLY} />
                <Block no={2} stage={SCHOOL} />
                <Block no={3} stage={HIGHER} />
                <Block no={4} stage={TEACHERS} />
            </ol>
        </div>
    );
}

function LearningEcosystem() {
    const [params] = useSearchParams();
    const variant = params.get("eco") === "a" ? "a" : "b";
    return (
        <section className="relative overflow-hidden border-b border-slate-100 bg-slate-50/60 px-5 py-16 sm:px-8 sm:py-24">
            <div className="mx-auto max-w-7xl">
                <div className="mx-auto max-w-3xl text-center">
                    <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl">
                        End-To-End Technology and <span className="text-red-600">Future Learning Ecosystem</span>
                    </h2>
                    <div className="mx-auto mt-4 h-[3px] w-20 rounded-full bg-red-600" />
                    <p className="mt-5 text-base text-slate-600 sm:text-lg">
                        From the first classroom to the first job, STEMSAGE supports every stage of learning.
                    </p>
                </div>
                {variant === "a" ? <OrbitRings /> : <BranchCards />}
                <MobileList />
            </div>
        </section>
    );
}

export default LearningEcosystem;
