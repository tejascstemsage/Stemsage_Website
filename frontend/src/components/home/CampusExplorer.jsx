import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

/* Interactive campus. Hover a building to see its name, click it to fly in and
   reveal its services. campus.svg marks its parts with data-stage / data-group;
   world-back/front.svg are the town around it, moving sprites sit in between. */
const VIEW = { x: 80, y: 85, w: 1080, h: 685 };
const PINS = { early: [425, 238], school: [830, 346], higher: [905, 262], teachers: [400, 376] };
const FOCUS = {
    early: { x: 405, y: 345, z: 1.8 },
    school: { x: 765, y: 520, z: 1.75 },
    higher: { x: 850, y: 320, z: 1.75 },
    teachers: { x: 420, y: 490, z: 2.15 },
    STEM: { x: 745, y: 500, z: 2.5 },
    Engineering: { x: 850, y: 470, z: 2.4 },
};
const WING_PINS = { STEM: [728, 448], Engineering: [905, 385] };
const PANEL = 400;
const WORLD = { x: -460, y: -200, w: 2160, h: 1260 };
const CORE_Y = 427;
const at = ([x, y]) => ({ left: `${((x - VIEW.x) / VIEW.w) * 100}%`, top: `${((y - VIEW.y) / VIEW.h) * 100}%` });

const box = (x, y, w, h) => ({ ...at([x, y]), width: `${(w / VIEW.w) * 100}%`, height: `${(h / VIEW.h) * 100}%` });
const iso = (u, v) => [620 + (u - v) * 0.866, 430 + (u + v) * 0.5];

/* Traffic. "u" sprites drive down-right, "v" sprites drive down-left. */
const BACK_SPRITES = [
    { img: "car-red-u", u: -900, v: -340, dir: "u", t: 26, d: 0 },
    { img: "car-white-u", u: -900, v: -340, dir: "u", t: 26, d: -13 },
    { img: "car-navy-v", u: -340, v: -900, dir: "v", t: 30, d: -9 },
    { img: "car-yellow-v", u: -340, v: -900, dir: "v", t: 30, d: -21 },
    { img: "boat", u: -536, v: -290, dir: "boat", t: 34, d: -8 },
];
const FRONT_SPRITES = [
    { img: "car-white-u", u: -900, v: 344, dir: "u", t: 28, d: -4 },
    { img: "car-red-u", u: -900, v: 344, dir: "u", t: 28, d: -17 },
    { img: "car-yellow-v", u: 344, v: -900, dir: "v", t: 27, d: -11 },
    { img: "car-navy-v", u: 344, v: -900, dir: "v", t: 27, d: -22 },
];
function Sprites({ list }) {
    return list.map((s, i) => {
        const [x, y] = iso(s.u, s.v);
        const boat = s.img === "boat";
        return (
            <img key={i} src={`/images/eco/${s.img}.svg`} alt="" className={`eco-go-${s.dir} pointer-events-none absolute max-w-none`}
                style={{ maxWidth: "none", ...(boat ? box(x - 50, y - 30, 80, 60) : box(x - 20, y - 30, 60, 60)), animationDuration: `${s.t}s`, animationDelay: `${s.d}s` }} />
        );
    });
}
function WorldLayer({ name, className = "" }) {
    return <img src={`/images/eco/${name}.svg`} alt="" className={`pointer-events-none absolute max-w-none ${className}`} style={{ ...box(WORLD.x, WORLD.y, WORLD.w, WORLD.h), maxWidth: "none" }} />;
}
function Cloud({ className }) {
    return (
        <svg viewBox="0 0 90 60" className={`pointer-events-none absolute ${className}`} aria-hidden="true">
            <path d="M14 52a13 13 0 0 1 3-26 21 21 0 0 1 40-7 16 16 0 0 1 21 13 10 10 0 0 1 0 20z" fill="#fff" fillOpacity="0.92" />
        </svg>
    );
}

function ServiceList({ items }) {
    return (
        <ul className="border-t border-slate-200">
            {items.map((t, i) => (
                <li key={t} className="eco-reveal border-b border-slate-200 py-1.5 text-[15px] sm:py-2 font-semibold leading-snug text-slate-800" style={{ animationDelay: `${0.15 + i * 0.06}s` }}>{t}</li>
            ))}
        </ul>
    );
}

function CampusExplorer({ stages, hub, title, subtitle }) {
    const frame = useRef(null);
    const section = useRef(null);
    const pinRefs = useRef({});
    const titleRef = useRef(null);
    const [svg, setSvg] = useState("");
    const [size, setSize] = useState({ w: 0, h: 0 });
    const [active, setActive] = useState(null);
    const [group, setGroup] = useState(null);
    const [hover, setHover] = useState(null);
    const [visible, setVisible] = useState(true);

    useEffect(() => {
        let live = true;
        fetch("/images/eco/campus.svg")
            .then((r) => (r.ok ? r.text() : Promise.reject(new Error(r.status))))
            .then((t) => live && setSvg(t))
            .catch(() => {});
        return () => { live = false; };
    }, []);

    useLayoutEffect(() => {
        const el = frame.current;
        const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
        ro.observe(el);
        return () => ro.disconnect();
    }, []);

    // pause all motion while the section is off screen
    useEffect(() => {
        const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
        io.observe(frame.current);
        return () => io.disconnect();
    }, []);

    const index = stages.findIndex((s) => s.id === active);
    const stage = stages[index];
    const wing = stage?.groups?.find((g) => g.title === group);

    const open = (id, g = null) => { setActive(id); setGroup(g); setHover(null); };
    const close = () => {
        const last = active;
        open(null);
        requestAnimationFrame(() => pinRefs.current[last]?.focus({ preventScroll: true }));
    };
    const step = (d) => open(stages[(index + d + stages.length) % stages.length].id);

    useEffect(() => {
        if (!active) return;
        titleRef.current?.focus({ preventScroll: true });
        if (window.innerWidth < 1000) section.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }, [active]);

    const onSceneClick = (e) => {
        if (e.target.closest?.("button")) return;
        const id = e.target.closest?.("[data-stage]")?.dataset.stage;
        const g = e.target.closest?.("[data-group]")?.dataset.group;
        if (!id) { if (active) close(); return; }
        if (id === active) { if (g) setGroup(g); return; }
        open(id);
    };
    const onSceneOver = (e) => {
        if (e.pointerType !== "mouse") return;
        const id = e.target.closest?.("[data-stage]")?.dataset.stage ?? null;
        setHover(id === active ? null : id);
    };

    // camera
    const wide = size.w >= 1000;
    const base = Math.max(wide ? Math.min(1.06, size.w / 1180) : Math.min(0.76, Math.max(size.w / 860, 0.45)), size.w / WORLD.w);
    const f = FOCUS[group ?? active];
    const z = f ? (wide ? f.z : f.z * 0.92) : 1;
    const rows = (wing ?? stage)?.items.length ?? 0;
    const sheet = 175 + rows * 35 + (stage?.groups ? 45 : 0);
    const cx = f && wide ? (size.w - PANEL) / 2 : size.w / 2;
    const cy = f ? (wide ? size.h / 2 : Math.max(110, (size.h - sheet) / 2)) : size.h * (wide ? 0.635 : 0.66);
    const px = (f ? f.x : 620) - VIEW.x;
    const py = (f ? f.y : CORE_Y) - VIEW.y;
    const camera = `translate(${cx - px * base * z}px, ${cy - py * base * z}px) scale(${z})`;
    const fade = `transition-opacity duration-500 ${active ? "opacity-0" : ""}`;

    return (
        <section ref={section} className={`relative scroll-mt-16 overflow-hidden border-b border-slate-100 bg-[#C9DDB8] ${visible ? "" : "eco-paused"}`}
            onKeyDown={(e) => { if (e.key === "Escape" && active) close(); }}>
            <div ref={frame} className="relative h-[700px] overflow-hidden lg:h-[940px]" onClick={onSceneClick} onPointerOver={onSceneOver} onPointerLeave={() => setHover(null)}>
                <div className="eco-scene eco-camera absolute left-0 top-0 origin-top-left" data-active={active ?? undefined} data-hover={hover ?? undefined}
                    style={{ width: VIEW.w * base, height: VIEW.h * base, transform: camera, visibility: size.w ? "visible" : "hidden" }}>
                    <WorldLayer name="world-back" />
                    <Sprites list={BACK_SPRITES} />
                    <div className="absolute inset-0 [&>svg]:h-full [&>svg]:w-full [&>svg]:overflow-visible" aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />

                    <div className={`pointer-events-none absolute ${fade}`} style={at([620, 430])}>
                        <div className="-translate-x-1/2 -translate-y-1/2">
                            <div style={{ transform: `scale(${Math.min(1, base)})` }}>{hub}</div>
                        </div>
                    </div>

                    <Sprites list={FRONT_SPRITES} />
                    <WorldLayer name="world-front" className="opacity-90" />

                    {stages.map((s, i) => {
                        const on = hover === s.id;
                        return (
                            <button key={s.id} type="button" ref={(n) => { pinRefs.current[s.id] = n; }}
                                aria-label={`Explore ${s.title}`} tabIndex={active ? -1 : 0}
                                onClick={() => open(s.id)} onFocus={() => setHover(s.id)} onBlur={() => setHover(null)}
                                onPointerEnter={(e) => e.pointerType === "mouse" && setHover(s.id)}
                                className={`absolute z-10 flex -translate-x-1/2 -translate-y-1/2 items-center rounded-full bg-red-600 text-white shadow-lg ring-2 ring-white transition-opacity duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-900 ${on ? "z-20" : ""} ${active ? "pointer-events-none opacity-0" : ""}`}
                                style={at(PINS[s.id])}>
                                {!on && <span className="eco-ping absolute inset-0 rounded-full bg-red-600" aria-hidden="true" />}
                                <span className="relative flex h-8 w-8 items-center justify-center text-sm font-extrabold sm:h-9 sm:w-9">{i + 1}</span>
                                <span className={`relative overflow-hidden whitespace-nowrap text-sm font-extrabold transition-[max-width,padding] duration-300 ${on ? "max-w-[220px] pr-4" : "max-w-0"}`}>{s.title}</span>
                            </button>
                        );
                    })}

                    {stage?.groups?.map((g) => (
                        <button key={g.title} type="button" onClick={() => setGroup(g.title)} aria-pressed={group === g.title}
                            className={`eco-reveal absolute z-10 whitespace-nowrap rounded-full px-4 py-2 text-xs font-extrabold shadow-lg ring-2 ring-white sm:text-sm ${group === g.title ? "bg-red-600 text-white" : "bg-slate-900 text-white hover:bg-red-600"}`}
                            style={{ ...at(WING_PINS[g.title]), translate: "-50% -50%", scale: String((wide ? 1 : 0.8) / z), animationDelay: "0.5s" }}>
                            {g.title}
                        </button>
                    ))}
                </div>

                {/* morning light and haze behind the heading */}
                <div className="eco-sun pointer-events-none absolute inset-0" />
                <div className={`eco-haze pointer-events-none absolute inset-x-0 top-0 h-[320px] lg:h-[365px] ${fade}`} />
                <Cloud className={`eco-cloud-a left-[6%] top-[250px] w-24 lg:w-36 ${fade}`} />
                <Cloud className={`eco-cloud-b right-[8%] top-[225px] w-20 lg:w-44 ${fade}`} />
                <Cloud className={`eco-cloud-b left-[27%] top-[262px] hidden w-24 lg:block ${fade}`} />

                <div className={`pointer-events-none absolute inset-x-0 top-0 px-5 pt-14 text-center sm:pt-16 ${fade}`}>
                    <h2 className="mx-auto max-w-3xl text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl">{title}</h2>
                    <p className="mx-auto mt-4 max-w-3xl text-base text-slate-700 sm:text-lg">{subtitle}</p>
                </div>

                <p className={`pointer-events-none absolute inset-x-0 bottom-5 text-center lg:bottom-8 ${fade}`}>
                    <span className="inline-block rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-800 shadow-lg">Select a building to see what we offer there</span>
                </p>
            </div>

            {stage && (
                <aside key={stage.id} aria-label={stage.title}
                    className="eco-panel absolute inset-x-3 bottom-3 z-30 flex max-h-[600px] flex-col rounded-2xl bg-white p-5 shadow-2xl min-[1000px]:inset-x-auto min-[1000px]:bottom-auto min-[1000px]:right-[max(1.25rem,calc((100vw-80rem)/2))] min-[1000px]:top-16 min-[1000px]:max-h-[640px] min-[1000px]:w-[360px] min-[1000px]:p-6">
                        <div className="flex items-start gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-600 text-sm font-extrabold text-white">{index + 1}</span>
                            <h3 ref={titleRef} tabIndex={-1} className="flex-1 pt-0.5 text-2xl font-extrabold leading-tight tracking-tight text-slate-900 outline-none">{stage.title}</h3>
                            <button type="button" onClick={close} aria-label="Back to full campus" className="-mr-2 -mt-1 flex h-10 w-10 items-center justify-center text-slate-500 hover:text-slate-900"><X className="h-5 w-5" /></button>
                        </div>

                        <div className="mt-5 min-h-0 flex-1 overflow-y-auto">
                            {stage.groups && (
                                <div className="mb-4 grid grid-cols-3 border-b border-slate-200" role="group" aria-label="School programmes">
                                    {[null, ...stage.groups.map((g) => g.title)].map((g) => (
                                        <button key={g ?? "all"} type="button" onClick={() => setGroup(g)} aria-pressed={group === g}
                                            className={`-mb-px border-b-2 pb-2.5 pt-1 text-sm font-bold ${group === g ? "border-red-600 text-red-600" : "border-transparent text-slate-500 hover:text-slate-900"}`}>
                                            {g ?? "All schools"}
                                        </button>
                                    ))}
                                </div>
                            )}
                            <ServiceList key={group ?? "all"} items={wing ? wing.items : stage.items} />
                        </div>

                        <div className="mt-5 flex items-center justify-between gap-3">
                            <Link to="/contact" className="rounded-lg bg-red-600 px-5 py-3 text-sm font-bold text-white hover:bg-red-700">Enquire now</Link>
                            <div className="flex">
                                <button type="button" onClick={() => step(-1)} aria-label="Previous building" className="flex h-11 w-11 items-center justify-center text-slate-700 hover:text-red-600"><ChevronLeft className="h-6 w-6" /></button>
                                <button type="button" onClick={() => step(1)} aria-label="Next building" className="flex h-11 w-11 items-center justify-center text-slate-700 hover:text-red-600"><ChevronRight className="h-6 w-6" /></button>
                            </div>
                        </div>
                </aside>
            )}
        </section>
    );
}

export default CampusExplorer;
