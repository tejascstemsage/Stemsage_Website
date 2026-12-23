import { useLayoutEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";

/* ============================================================
   END-TO-END TECHNOLOGY AND FUTURE LEARNING ECOSYSTEM
   Brand colours only (navy + red), no icons.
   Two desktop layouts for review:  ?eco=campus  illustrated campus map (default)
                                    ?eco=photo   photo hub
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

/* ---------------- CAMPUS MAP (illustrated) ---------------- */
// campus.svg is drawn on this canvas; plates and hub are placed in its coordinates.
const VIEW = { x: 80, y: 85, w: 1080, h: 685 };
const at = (x, y) => ({ left: `${((x - VIEW.x) / VIEW.w) * 100}%`, top: `${((y - VIEW.y) / VIEW.h) * 100}%` });

function Plate({ x, y, no, label }) {
    return (
        <span className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-slate-900 px-4 py-2 text-sm font-extrabold tracking-tight text-white shadow-lg" style={at(x, y)}>
            <span className="mr-2 text-red-400">0{no}</span>{label}
        </span>
    );
}

function StageColumn({ no, stage }) {
    return (
        <div className="border-t-2 border-slate-900 pt-4">
            <h3 className="text-lg font-extrabold tracking-tight text-slate-900">
                <span className="mr-2 text-red-600">0{no}</span>{stage.title}
            </h3>
            <Chips items={stage.items} className="mt-3" />
            {stage.groups && (
                <div className="mt-5 grid grid-cols-2 gap-6">
                    {stage.groups.map((g) => (
                        <div key={g.title}>
                            <GroupLabel>{g.title}</GroupLabel>
                            <Chips items={g.items} />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

function CampusMap() {
    return (
        <div className="mx-auto mt-4 hidden max-w-7xl lg:block">
            <div className="relative mx-auto w-full max-w-[1080px]" style={{ aspectRatio: `${VIEW.w} / ${VIEW.h}` }}>
                <img src="/images/eco/campus.svg" alt="Illustrated STEMSAGE campus with a Montessori house, a school, a college and a teacher training room" className="absolute inset-0 h-full w-full" />
                <div className="absolute -translate-x-1/2 -translate-y-1/2" style={at(620, 430)}><Hub size="sm" /></div>
                <Plate x={335} y={228} no={1} label={EARLY.title} />
                <Plate x={850} y={655} no={2} label={SCHOOL.title} />
                <Plate x={965} y={205} no={3} label={HIGHER.title} />
                <Plate x={390} y={655} no={4} label={TEACHERS.title} />
            </div>
            <div className="mt-10 grid grid-cols-[1fr_2.1fr_1fr_1fr] gap-x-8">
                <StageColumn no={1} stage={EARLY} />
                <StageColumn no={2} stage={SCHOOL} />
                <StageColumn no={3} stage={HIGHER} />
                <StageColumn no={4} stage={TEACHERS} />
            </div>
        </div>
    );
}

/* ---------------- PHOTO HUB ---------------- */
const PHOTOS = { early: "/images/eco/early.webp", school: "/images/eco/school.webp", higher: "/images/eco/college.webp", teachers: "/images/eco/teachers.webp" };

function PhotoStage({ no, stage, photo, flip = false }) {
    return (
        <div className={`flex items-start gap-6 ${flip ? "flex-row-reverse text-right" : ""}`}>
            <div className="relative shrink-0">
                <img data-eco-photo src={photo} alt={stage.title} loading="lazy" className="h-36 w-36 rounded-full object-cover shadow-xl ring-4 ring-white" />
                <span className="absolute -bottom-1 left-1/2 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full bg-red-600 text-sm font-extrabold text-white ring-4 ring-white">{no}</span>
            </div>
            <div className="min-w-0 flex-1 pt-3">
                <h3 className="text-xl font-extrabold tracking-tight text-slate-900">{stage.title}</h3>
                <Chips items={stage.items} className={`mt-3 ${flip ? "justify-end" : ""}`} />
                {stage.groups && (
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        {stage.groups.map((g) => (
                            <div key={g.title}>
                                <GroupLabel right={flip}>{g.title}</GroupLabel>
                                <Chips items={g.items} className={flip ? "justify-end" : ""} />
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

function PhotoHub() {
    const wrap = useRef(null);
    const [lines, setLines] = useState({ w: 0, h: 0, hub: null, ends: [] });
    useLayoutEffect(() => {
        const measure = () => {
            const el = wrap.current; if (!el) return;
            const r = el.getBoundingClientRect();
            const c = (n) => { const b = n.getBoundingClientRect(); return { x: b.left - r.left + b.width / 2, y: b.top - r.top + b.height / 2, r: b.width / 2 }; };
            const photos = [...el.querySelectorAll("[data-eco-photo]")].map(c);
            if (photos.length < 4) return;
            const hub = { x: r.width / 2, y: (photos[0].y + photos[2].y) / 2 };
            setLines({ w: r.width, h: r.height, hub, ends: photos });
        };
        measure();
        const ro = new ResizeObserver(measure); ro.observe(wrap.current);
        return () => ro.disconnect();
    }, []);
    const { hub } = lines;
    return (
        <div ref={wrap} className="relative mx-auto mt-14 hidden max-w-7xl lg:block">
            {hub && (
                <svg className="pointer-events-none absolute inset-0" width={lines.w} height={lines.h} aria-hidden="true">
                    {lines.ends.map((p, i) => {
                        const dir = p.x < hub.x ? 1 : -1;
                        const sx = p.x + dir * p.r, ex = hub.x - dir * 80;
                        return <path key={i} d={`M ${sx} ${p.y} C ${(sx + ex) / 2} ${p.y}, ${(sx + ex) / 2} ${hub.y}, ${ex} ${hub.y}`} fill="none" stroke="#0F1B3D" strokeOpacity="0.3" strokeWidth="1.5" strokeDasharray="5 5" />;
                    })}
                </svg>
            )}
            {hub && <div className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: hub.x, top: hub.y }}><Hub size="sm" /></div>}
            <div className="grid grid-cols-[1fr_240px_1fr] gap-y-14">
                <div className="col-start-1 row-start-1"><PhotoStage no={1} stage={EARLY} photo={PHOTOS.early} flip /></div>
                <div className="col-start-3 row-start-1"><PhotoStage no={3} stage={HIGHER} photo={PHOTOS.higher} /></div>
                <div className="col-start-1 row-start-2"><PhotoStage no={4} stage={TEACHERS} photo={PHOTOS.teachers} flip /></div>
                <div className="col-start-3 row-start-2"><PhotoStage no={2} stage={SCHOOL} photo={PHOTOS.school} /></div>
            </div>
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
function MobileList({ campus }) {
    return (
        <div className="mx-auto mt-10 max-w-2xl lg:hidden">
            {campus ? (
                <div className="relative -mx-4 mb-8" style={{ aspectRatio: `${VIEW.w} / ${VIEW.h}` }}>
                    <img src="/images/eco/campus.svg" alt="Illustrated STEMSAGE campus" className="absolute inset-0 h-full w-full" />
                    <div className="absolute -translate-x-1/2 -translate-y-1/2 scale-[0.4] sm:scale-[0.62]" style={at(620, 430)}><Hub size="sm" /></div>
                </div>
            ) : (
                <div className="mb-8 flex justify-center"><Hub size="sm" /></div>
            )}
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
    const variant = params.get("eco") === "photo" ? "photo" : "campus";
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
                {variant === "photo" ? <PhotoHub /> : <CampusMap />}
                <MobileList campus={variant === "campus"} />
            </div>
        </section>
    );
}

export default LearningEcosystem;
