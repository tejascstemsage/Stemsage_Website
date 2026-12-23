import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import INTERIORS from "../../data/campusInteriors.json";

/* Interactive campus. Hover a building to see its name, click it to fly in; the
   view then opens into its interior (inside-<key>.svg), one room per service.
   campus.svg marks its parts with data-stage / data-group;
   world-back/front.svg are the town around it, moving sprites sit in between. */
const VIEW = { x: 80, y: 85, w: 1080, h: 685 };
const PINS = { early: [425, 238], school: [830, 346], higher: [905, 262], teachers: [400, 376] };
const FOCUS = {
    early: { x: 440, y: 320, z: 2.6 },
    school: { x: 800, y: 480, z: 2.6 },
    higher: { x: 850, y: 320, z: 2.6 },
    teachers: { x: 420, y: 490, z: 2.8 },
};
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

/* Service names: rows on desktop, compact chips on phones. */
function ServiceList({ items, room, hoverRoom, onRoom, onHover }) {
    return (
        <ul className="flex flex-wrap gap-2 min-[1000px]:block min-[1000px]:border-t min-[1000px]:border-slate-200">
            {items.map((t, i) => {
                const on = room === i;
                return (
                    <li key={t} className="eco-reveal min-[1000px]:border-b min-[1000px]:border-slate-200" style={{ animationDelay: `${0.5 + i * 0.05}s` }}>
                        <button type="button" aria-pressed={on} onClick={() => onRoom(on ? null : i)}
                            onPointerEnter={(e) => e.pointerType === "mouse" && onHover(i)} onPointerLeave={() => onHover(null)}
                            className={`rounded-md border px-2.5 py-1.5 text-left text-[13px] font-semibold leading-snug transition-colors min-[1000px]:w-full min-[1000px]:rounded-none min-[1000px]:border-0 min-[1000px]:px-0 min-[1000px]:py-2 min-[1000px]:text-[15px] ${on ? "border-red-600 bg-red-600 text-white min-[1000px]:bg-transparent min-[1000px]:text-red-600" : `border-slate-300 text-slate-800 ${hoverRoom === i ? "min-[1000px]:text-red-600" : ""}`}`}>
                            {t}
                        </button>
                    </li>
                );
            })}
        </ul>
    );
}

const svgCache = {};
const loadSvg = (name) => (svgCache[name] ??= fetch(`/images/eco/${name}.svg`)
    .then((r) => (r.ok ? r.text() : Promise.reject(new Error(r.status))))
    .catch((e) => { delete svgCache[name]; throw e; }));

/* Inside a building: a floor of rooms, one per service. */
function Interior({ sceneKey, names, size, wide, area, room, hoverRoom, onRoom, onHover, leaving, quick }) {
    const [svg, setSvg] = useState("");
    useEffect(() => {
        let live = true;
        loadSvg(`inside-${sceneKey}`).then((t) => live && setSvg(t)).catch(() => {});
        return () => { live = false; };
    }, [sceneKey]);

    const m = INTERIORS[sceneKey];
    const base = Math.min(area.w / m.w, area.h / m.h, 1.7);
    const target = room === null ? null : m.rooms[room];
    const focus = target ? Math.max(base * 1.25, Math.min((area.w * 0.8) / m.rw, (area.h * 0.8) / m.rh, 2.3)) : base;
    const px = target ? target[0] : m.x + m.w / 2;
    const py = target ? target[1] - 40 : m.y + m.h / 2;
    const camera = `translate(${area.x + area.w / 2 - px * focus}px, ${area.y + area.h / 2 - py * focus}px) scale(${focus})`;
    const roomOf = (e) => { const r = e.target.closest?.("[data-room]")?.dataset.room; return r === undefined ? null : Number(r); };
    const lit = hoverRoom ?? room;

    return (
        <div className={`absolute inset-0 overflow-hidden ${leaving ? "eco-inside-out" : quick ? "eco-inside-quick" : "eco-inside"}`} style={{ width: size.w, height: size.h, visibility: svg ? "visible" : "hidden" }}
            onClick={(e) => { if (e.target.closest?.("button")) return; e.stopPropagation(); const r = roomOf(e); onRoom(r === room ? null : r); }}
            onPointerOver={(e) => { e.stopPropagation(); if (e.pointerType === "mouse") onHover(roomOf(e)); }}>
            <div className="eco-camera absolute left-0 top-0 origin-top-left" data-lit={lit ?? undefined} style={{ transform: camera }}>
                <div aria-hidden="true" className="absolute [&>svg]:h-full [&>svg]:w-full [&>svg]:overflow-visible" style={{ left: m.x, top: m.y, width: m.w, height: m.h }} dangerouslySetInnerHTML={{ __html: svg }} />
                {names.map((n, i) => {
                    const [x, y] = m.rooms[i];
                    if (!wide && room !== i) return null;
                    return (
                        <button key={n} type="button" tabIndex={-1} onClick={() => onRoom(room === i ? null : i)}
                            className="absolute left-0 top-0" style={{ transform: `translate(${x}px, ${y - m.top}px) scale(${1 / focus})`, transformOrigin: "0 0" }}>
                            <span className={`eco-reveal absolute bottom-0 left-0 block -translate-x-1/2 whitespace-nowrap rounded-md px-3 py-1.5 text-[13px] font-bold shadow-md ${lit === i ? "bg-red-600 text-white" : "bg-white text-slate-900"}`} style={{ animationDelay: `${(quick ? 0.2 : 0.8) + i * 0.06}s` }}>{n}</span>
                        </button>
                    );
                })}
            </div>
        </div>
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

    const [room, setRoom] = useState(null);
    const [hoverRoom, setHoverRoom] = useState(null);
    const [leaving, setLeaving] = useState(null);
    const [quick, setQuick] = useState(false);

    useEffect(() => {
        let live = true;
        loadSvg("campus").then((t) => live && setSvg(t)).catch(() => {});
        return () => { live = false; };
    }, []);
    useEffect(() => {
        if (!leaving) return undefined;
        const t = setTimeout(() => setLeaving(null), 400);
        return () => clearTimeout(t);
    }, [leaving]);
    // warm the interior while the pointer is over a building
    useEffect(() => { if (hover) loadSvg(`inside-${hover}`).catch(() => {}); }, [hover]);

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

    const sceneKey = group ?? active;
    const open = (id, g = null) => { setActive(id); setGroup(g); setHover(null); setRoom(null); setHoverRoom(null); setQuick(false); };
    const showGroup = (g) => { setGroup(g); setRoom(null); setHoverRoom(null); setQuick(true); };
    const close = () => {
        const last = active;
        setLeaving({ key: sceneKey, names: (wing ?? stage).items });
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
        if (id !== active) open(id, g ?? null);
    };
    const onSceneOver = (e) => {
        if (e.pointerType !== "mouse") return;
        const id = e.target.closest?.("[data-stage]")?.dataset.stage ?? null;
        setHover(id === active ? null : id);
    };

    // camera
    const wide = size.w >= 1000;
    const base = Math.max(wide ? Math.min(1.06, size.w / 1180) : Math.min(0.76, Math.max(size.w / 860, 0.45)), size.w / WORLD.w);
    const f = FOCUS[active];
    const z = f ? (wide ? f.z : f.z * 0.92) : 1;
    const right = wide ? Math.max(20, (size.w - 1280) / 2) : 0;
    const sheet = 330 + (stage?.groups ? 50 : 0);
    const area = wide
        ? { x: 24, y: 56, w: size.w - PANEL - right - 34, h: size.h - 200 }
        : { x: 8, y: 34, w: size.w - 16, h: size.h - sheet - 70 };
    const cx = f && wide ? (size.w - PANEL) / 2 : size.w / 2;
    const cy = f ? (wide ? size.h * 0.47 : (size.h - sheet) / 2) : size.h * (wide ? 0.61 : 0.6);
    const px = (f ? f.x : 620) - VIEW.x;
    const py = (f ? f.y : CORE_Y) - VIEW.y;
    const camera = `translate(${cx - px * base * z}px, ${cy - py * base * z}px) scale(${z})`;
    const fade = `transition-opacity duration-500 ${active ? "opacity-0" : ""}`;

    return (
        <section ref={section} className={`relative scroll-mt-16 overflow-hidden bg-[#C9DDB8] ${visible ? "" : "eco-paused"}`}
            onKeyDown={(e) => { if (e.key === "Escape" && active) { if (room !== null) setRoom(null); else close(); } }}>
            <div ref={frame} className="relative h-[780px] overflow-hidden lg:h-[1060px]" onClick={onSceneClick} onPointerOver={onSceneOver} onPointerLeave={() => setHover(null)}>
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
                </div>

                {/* morning light and haze behind the heading */}
                <div className="eco-sun pointer-events-none absolute inset-0" />
                <div className={`eco-haze pointer-events-none absolute inset-x-0 top-0 h-[340px] lg:h-[400px] ${fade}`} />
                <Cloud className={`eco-cloud-a left-[6%] top-[250px] w-24 lg:w-36 ${fade}`} />
                <Cloud className={`eco-cloud-b right-[8%] top-[225px] w-20 lg:w-44 ${fade}`} />
                <Cloud className={`eco-cloud-b left-[27%] top-[262px] hidden w-24 lg:block ${fade}`} />

                {size.w > 0 && (active ? { key: sceneKey, names: (wing ?? stage).items } : leaving) && (() => {
                    const v = active ? { key: sceneKey, names: (wing ?? stage).items } : leaving;
                    return (
                        <Interior key={v.key} sceneKey={v.key} names={v.names} size={size} wide={wide} area={area} leaving={!active} quick={quick}
                            room={room} hoverRoom={hoverRoom} onRoom={setRoom} onHover={setHoverRoom} />
                    );
                })()}

                {/* the section melts into the page at both ends */}
                {active && <div className="eco-panel pointer-events-none absolute inset-x-0 top-0 h-8 bg-gradient-to-b lg:h-20 from-white to-transparent" />}
                <div className="eco-haze-end pointer-events-none absolute inset-x-0 bottom-0 h-28 lg:h-56" />

                <div className={`pointer-events-none absolute inset-x-0 top-0 px-5 pt-16 text-center sm:pt-20 ${fade}`}>
                    <h2 className="mx-auto max-w-3xl text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl">{title}</h2>
                    <p className="mx-auto mt-5 max-w-3xl text-base text-slate-700 sm:text-lg">{subtitle}</p>
                </div>

                <p className={`pointer-events-none absolute inset-x-0 bottom-16 text-center lg:bottom-28 ${fade}`}>
                    <span className="inline-block rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-800 shadow-lg">Select a building to see what we offer there</span>
                </p>
            </div>

            {stage && (
                <aside key={stage.id} aria-label={stage.title}
                    className="eco-panel absolute inset-x-3 bottom-6 z-30 flex max-h-[430px] flex-col rounded-2xl bg-white p-5 shadow-2xl min-[1000px]:inset-x-auto min-[1000px]:bottom-auto min-[1000px]:right-[max(1.25rem,calc((100vw-80rem)/2))] min-[1000px]:top-20 min-[1000px]:max-h-[640px] min-[1000px]:w-[360px] min-[1000px]:p-6">
                        <div className="flex items-start gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-600 text-sm font-extrabold text-white">{index + 1}</span>
                            <h3 ref={titleRef} tabIndex={-1} className="flex-1 pt-0.5 text-2xl font-extrabold leading-tight tracking-tight text-slate-900 outline-none">{stage.title}</h3>
                            <button type="button" onClick={close} aria-label="Back to full campus" className="-mr-2 -mt-1 flex h-10 w-10 items-center justify-center text-slate-500 hover:text-slate-900"><X className="h-5 w-5" /></button>
                        </div>

                        <div className="mt-5 min-h-0 flex-1 overflow-y-auto">
                            {stage.groups && (
                                <div className="mb-4 grid grid-cols-3 border-b border-slate-200" role="group" aria-label="School programmes">
                                    {[null, ...stage.groups.map((g) => g.title)].map((g) => (
                                        <button key={g ?? "all"} type="button" onClick={() => showGroup(g)} aria-pressed={group === g}
                                            className={`-mb-px border-b-2 pb-2.5 pt-1 text-sm font-bold ${group === g ? "border-red-600 text-red-600" : "border-transparent text-slate-500 hover:text-slate-900"}`}>
                                            {g ?? "All schools"}
                                        </button>
                                    ))}
                                </div>
                            )}
                            <ServiceList key={group ?? "all"} items={wing ? wing.items : stage.items} room={room} hoverRoom={hoverRoom} onRoom={setRoom} onHover={setHoverRoom} />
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
