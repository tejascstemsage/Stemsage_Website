import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Minus, Plus } from "lucide-react";
import INTERIORS from "../../data/campusInteriors.json";

/* A campus you move around like a map: scroll or pinch to zoom, drag to go
   anywhere. Two levels share one coordinate system. Outside is the town
   (world-back / campus / world-front); zoom in and it dissolves into the inside
   level, one connected floor where every service has a room.
   Phones and tablets get the town as a plain picture: no zoom, no indoor level.
   The camera lives in refs and is applied per frame, outside React. */
const VIEW = { x: 80, y: 85, w: 1080, h: 685 };
const WORLD = { x: -460, y: -200, w: 2160, h: 1260 };
const CORE = [620, 427];
const HUB = [620, 430];
const PINS = { early: [425, 238], school: [830, 346], higher: [905, 262], teachers: [400, 376] };
const K = INTERIORS.k;
const ZONES = INTERIORS.zones;
const INSIDE_AT = 2.55; // px per campus unit where the view goes indoors
const INSIDE_FULL = 3.0;
const SIMPLE = "(max-width: 999px), (pointer: coarse)";
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ramp = (v, a, b) => clamp((v - a) / (b - a), 0, 1);

const zoneBox = (key) => {
    const z = ZONES[key];
    return { x: z.at[0] - (z.w * K) / 2, y: z.at[1] - (z.h * K) / 2, w: z.w * K, h: z.h * K };
};
/* campus position of a room, and of the peak of its back wall */
const roomPoint = (key, i) => {
    const z = ZONES[key];
    const b = zoneBox(key);
    const [x, y] = z.rooms[i];
    return { x: b.x + (x - z.x) * K, y: b.y + (y - z.y) * K, top: b.y + (y - z.top - z.y) * K, w: z.rw * K, h: z.rh * K };
};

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
const px = (x, y, w, h) => ({ left: x, top: y, width: w, height: h, maxWidth: "none" });
function Sprites({ list }) {
    return list.map((s, i) => {
        const x = 620 + (s.u - s.v) * 0.866;
        const y = 430 + (s.u + s.v) * 0.5;
        const boat = s.img === "boat";
        return (
            <img key={i} src={`/images/eco/${s.img}.svg`} alt="" draggable="false" className={`eco-go-${s.dir} pointer-events-none absolute`}
                style={{ ...(boat ? px(x - 50, y - 30, 80, 60) : px(x - 20, y - 30, 60, 60)), animationDuration: `${s.t}s`, animationDelay: `${s.d}s` }} />
        );
    });
}
const Layer = ({ name, className = "" }) => (
    <img src={`/images/eco/${name}.svg`} alt="" draggable="false" className={`pointer-events-none absolute ${className}`} style={px(WORLD.x, WORLD.y, WORLD.w, WORLD.h)} />
);
function Cloud({ className }) {
    return (
        <svg viewBox="0 0 90 60" className={`absolute ${className}`} aria-hidden="true">
            <path d="M14 52a13 13 0 0 1 3-26 21 21 0 0 1 40-7 16 16 0 0 1 21 13 10 10 0 0 1 0 20z" fill="#fff" fillOpacity="0.92" />
        </svg>
    );
}

const svgCache = {};
const loadSvg = (name) => (svgCache[name] ??= fetch(`/images/eco/${name}.svg`)
    .then((r) => (r.ok ? r.text() : Promise.reject(new Error(r.status))))
    .catch((e) => { delete svgCache[name]; throw e; }));

function InlineSvg({ name }) {
    const [svg, setSvg] = useState("");
    useEffect(() => {
        let live = true;
        loadSvg(name).then((t) => live && setSvg(t)).catch(() => {});
        return () => { live = false; };
    }, [name]);
    return <div className="h-full w-full [&>svg]:h-full [&>svg]:w-full [&>svg]:overflow-visible" dangerouslySetInnerHTML={{ __html: svg }} />;
}

function CampusExplorer({ stages, hub, heading }) {
    const frame = useRef(null);
    const el = useRef({}); // elements the camera drives
    const labels = useRef({});
    const zones = useRef({});
    const cam = useRef({ x: 0, y: 0, s: 1 });
    const goal = useRef({ x: 0, y: 0, s: 1 });
    const view = useRef({ w: 0, h: 0, min: 1, max: 10, home: { x: 0, y: 0, s: 1 } });
    const raf = useRef(0);
    const pace = useRef(0.2);
    const last = useRef(0);
    const mix = useRef(0); // 0 outside, 1 inside; always runs to one end, so the levels never rest half-blended
    const settle = useRef(0);
    const drawRef = useRef(() => {});
    const tick = useRef(() => {});
    const [indoors, setIndoors] = useState(false); // load the inside level
    const [moved, setMoved] = useState(false); // the visitor has started exploring
    const [zoomed, setZoomed] = useState(false);
    const [visible, setVisible] = useState(true);
    const [simple, setSimple] = useState(() => window.matchMedia(SIMPLE).matches);
    useEffect(() => {
        const q = window.matchMedia(SIMPLE);
        const f = () => setSimple(q.matches);
        q.addEventListener("change", f);
        return () => q.removeEventListener("change", f);
    }, []);

    /* every floating name, with the campus point it belongs to */
    const names = useMemo(() => {
        const out = [];
        stages.forEach((s, n) => {
            const b = zoneBox(s.id);
            out.push({ id: `zone-${s.id}`, kind: "zone", no: n + 1, text: s.title, x: b.x + b.w / 2, y: Math.min(...s.items.map((_, i) => roomPoint(s.id, i).top)) });
            const sets = [[s.id, s.items], ...(s.groups ?? []).map((g) => [g.title, g.items])];
            sets.forEach(([key, items]) => {
                if (key !== s.id) { const g = zoneBox(key); out.push({ id: `zone-${key}`, kind: "wing", text: key, x: g.x + g.w / 2, y: Math.min(...items.map((_, i) => roomPoint(key, i).top)) }); }
                items.forEach((t, i) => { const r = roomPoint(key, i); out.push({ id: `${key}-${i}`, kind: "room", text: t, x: r.x, y: r.top }); });
            });
        });
        return out;
    }, [stages]);

    const limit = (c) => {
        const { w, h, min, max, home } = view.current;
        const s = clamp(c.s, min, max);
        const t = 1 - ramp(s / min, 1, 1.4);
        const free = Math.max(0, home.y + WORLD.y * s) * t;
        return {
            s,
            x: clamp(c.x, w - (WORLD.x + WORLD.w) * s, -WORLD.x * s),
            y: clamp(c.y, h - (WORLD.y + WORLD.h) * s, -WORLD.y * s + free),
        };
    };

    const draw = () => {
        const { x, y, s } = cam.current;
        const { w, h, min } = view.current;
        const e = el.current;
        const inside = mix.current;
        const intro = 1 - ramp(s / min, 1.03, 1.35);
        const m = `translate(${x}px, ${y}px) scale(${s})`;
        e.out.style.transform = m;
        e.out.style.display = inside === 1 ? "none" : "";
        e.inn.style.transform = m;
        e.inn.style.opacity = inside;
        e.inn.style.display = inside === 0 ? "none" : "";
        e.sun.style.opacity = 1 - inside * 0.7;
        e.intro.style.opacity = intro;
        e.haze.style.opacity = intro;
        e.intro.style.transform = `translateY(${(1 - intro) * -30}px)`;
        const hs = clamp(s * 0.95, 0.42, 1) * (1 - 0.25 * inside);
        e.hub.style.transform = `translate(${x + HUB[0] * s}px, ${y + HUB[1] * s}px) scale(${hs})`;
        // rooms outside the frame cost nothing
        Object.entries(zones.current).forEach(([key, node]) => {
            if (!node) return;
            const b = zoneBox(key);
            const seen = inside > 0 && x + (b.x + b.w) * s > -80 && x + b.x * s < w + 80 && y + (b.y + b.h) * s > -80 && y + b.y * s < h + 80;
            node.style.display = seen ? "" : "none";
        });
        stages.forEach((st) => {
            const node = labels.current[`pin-${st.id}`];
            if (!node) return;
            const [a, b] = PINS[st.id];
            const px = x + a * s;
            // on the full map, a label near the edge of a small phone stays fully visible
            const half = intro > 0 ? node.offsetWidth / 2 + 8 : 0;
            const left = px + intro * (clamp(px, half, w - half) - px);
            node.style.transform = `translate(${left}px, ${y + b * s}px) translate(-50%, -50%)`;
            node.style.opacity = 1 - ramp(inside, 0, 0.5);
            node.style.visibility = inside > 0.5 ? "hidden" : "visible";
        });
        const roomIn = inside * ramp(s, 2.6, 3);
        names.forEach((n) => {
            const node = labels.current[n.id];
            if (!node) return;
            const a = x + n.x * s;
            const b = y + n.y * s;
            const o = n.kind === "room" ? roomIn : inside * (n.kind === "zone" ? 1 : 1 - ramp(s, 7, 8));
            const on = o > 0.02 && a > -160 && a < w + 160 && b > -10 && b < h + 60;
            node.style.visibility = on ? "visible" : "hidden";
            if (!on) return;
            node.style.opacity = o;
            node.style.transform = `translate(${a}px, ${b}px) translate(-50%, -100%)`;
        });
        if (e.map) {
            const mw = 176 / WORLD.w;
            e.mapBox.style.transform = `translate(${(-x / s - WORLD.x) * mw}px, ${(-y / s - WORLD.y) * mw}px)`;
            e.mapBox.style.width = `${(w / s) * mw}px`;
            e.mapBox.style.height = `${(h / s) * mw}px`;
        }
    };
    useEffect(() => {
        const collect = (attr) => Object.fromEntries([...frame.current.querySelectorAll(`[data-${attr}]`)].map((n) => [n.dataset[attr], n]));
        el.current = collect("part");
        labels.current = collect("label");
        zones.current = collect("zone");
        drawRef.current = draw;
        tick.current = () => {
            const c = cam.current;
            const g = goal.current;
            const now = performance.now();
            const k = 1 - (1 - pace.current) ** (clamp(now - last.current, 4, 120) / 16.7);
            const level = c.s > INSIDE_AT + (mix.current > 0.5 ? -0.12 : 0.12) ? 1 : 0;
            const stepBy = clamp(now - last.current, 4, 120) / 380;
            mix.current = level ? Math.min(1, mix.current + stepBy) : Math.max(0, mix.current - stepBy);
            last.current = now;
            c.x += (g.x - c.x) * k; c.y += (g.y - c.y) * k; c.s += (g.s - c.s) * k;
            const done = mix.current === level && Math.abs(g.x - c.x) < 0.3 && Math.abs(g.y - c.y) < 0.3 && Math.abs(g.s - c.s) < 0.0008 * g.s;
            if (done) { c.x = g.x; c.y = g.y; c.s = g.s; }
            drawRef.current();
            raf.current = done ? 0 : requestAnimationFrame(() => tick.current());
        };
    });
    /* While moving, the picture is moved as one texture; it is redrawn sharp on rest. */
    const go = useCallback((next, speed = 0.2, instant = false) => {
        goal.current = limit(next);
        pace.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches || instant ? 1 : speed;
        frame.current.classList.add("eco-moving");
        clearTimeout(settle.current);
        settle.current = setTimeout(() => frame.current?.classList.remove("eco-moving"), 260);
        const z = goal.current.s / view.current.min;
        setZoomed(z > 1.06);
        if (goal.current.s > view.current.min * 1.05) setIndoors(true);
        if (!raf.current) { last.current = performance.now(); raf.current = requestAnimationFrame(() => tick.current()); }
    }, []);
    const zoomAt = useCallback((factor, ax, ay, speed) => {
        const g = goal.current;
        const s = clamp(g.s * factor, view.current.min, view.current.max);
        const f = s / g.s;
        // easing out to the start also eases back to the opening composition
        const back = factor < 1 ? 1 - ramp(s / view.current.min, 1, 1.5) : 0;
        const home = view.current.home;
        const n = { s, x: ax - (ax - g.x) * f, y: ay - (ay - g.y) * f };
        n.x += (home.x - n.x) * back; n.y += (home.y - n.y) * back;
        go(n, speed);
        setMoved(true);
    }, [go]);
    const flyTo = useCallback((x, y, s) => {
        const { w, h } = view.current;
        go({ s, x: w / 2 - x * s, y: h / 2 - y * s }, 0.075);
        setMoved(true);
    }, [go]);
    const flyToStage = (id) => {
        if (simple) { document.getElementById(`stage-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
        const b = zoneBox(id);
        const { w, h, max } = view.current;
        flyTo(b.x + b.w / 2, b.y + b.h / 2, clamp(Math.min((w * 0.86) / b.w, (h * 0.66) / b.h), INSIDE_FULL + 0.25, max));
        frame.current.focus({ preventScroll: true });
    };
    const goHome = () => go(view.current.home, 0.09);
    const middleZoom = (f) => zoomAt(f, view.current.w / 2, view.current.h / 2, 0.14);

    // size and opening view
    useEffect(() => {
        const ro = new ResizeObserver(() => {
            if (!frame.current) return; // the visitor has just left the page
            const w = frame.current.clientWidth;
            const h = frame.current.clientHeight;
            const wide = w >= 1000;
            const s = Math.max(wide ? Math.min(1.06, w / 1180, (h - 235) / 640) : Math.min(0.76, Math.max(w / 860, 0.45)), w / WORLD.w);
            const atHome = Math.abs(goal.current.s - view.current.min) < 0.001;
            view.current = { w, h, min: s, max: wide ? 13 : 7, home: { s, x: w / 2 - CORE[0] * s, y: 245 + (h - 245) / 2 - CORE[1] * s } };
            goal.current = atHome || !view.current.ready ? limit(view.current.home) : limit(goal.current);
            view.current.ready = true;
            cam.current = { ...goal.current };
            drawRef.current();
        });
        ro.observe(frame.current);
        return () => { ro.disconnect(); cancelAnimationFrame(raf.current); raf.current = 0; clearTimeout(settle.current); };
    }, []);
    useEffect(() => { drawRef.current(); }, [indoors]);
    useEffect(() => { if (simple && view.current.ready) go(view.current.home, 1, true); }, [simple, go]);
    useEffect(() => {
        const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
        io.observe(frame.current);
        return () => io.disconnect();
    }, []);

    /* Gestures. The page must never feel stuck: the wheel only zooms once the
       mouse has actually been moved over the campus, scrolling down from the
       opening view always continues down the page, and a drag that reaches the
       edge of the campus on a phone goes on to scroll the page. */
    useEffect(() => {
        if (simple) return undefined;
        const node = frame.current;
        const pts = new Map();
        let aimed = false; let lastXY = null; let lastPass = 0; let lastZoom = 0;
        let start = null; let dragged = false; let vel = { x: 0, y: 0, t: 0 };
        const local = (e) => { const r = node.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };

        const onWheel = (e) => {
            const now = performance.now();
            const d = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
            const atMin = goal.current.s <= view.current.min * 1.001;
            const gestureTail = now - lastZoom < 220;
            if (!e.ctrlKey && ((!aimed && atMin) || (atMin && d > 0 && !gestureTail))) { lastPass = now; aimed = false; return; }
            e.preventDefault();
            if (atMin && d > 0) { lastZoom = now; return; }
            lastZoom = now;
            const p = local(e);
            zoomAt(Math.exp(-clamp(d, -160, 160) * (e.ctrlKey ? 0.011 : 0.0019)), p.x, p.y);
        };
        const onDown = (e) => {
            if (e.button || e.target.closest("[data-ui]")) return;
            pts.set(e.pointerId, local(e));
            dragged = false; vel = { x: 0, y: 0, t: performance.now() };
            start = { ...local(e) };
        };
        const onMove = (e) => {
            if (e.pointerType === "mouse" && !pts.size) {
                const same = lastXY && lastXY.x === e.clientX && lastXY.y === e.clientY;
                if (lastXY && !same && performance.now() - lastPass > 250) aimed = true;
                lastXY = { x: e.clientX, y: e.clientY };
                const id = e.target.closest?.("[data-stage]")?.dataset.stage ?? e.target.closest?.("[data-pin]")?.dataset.pin;
                if (id) el.current.out.dataset.hover = id; else delete el.current.out.dataset.hover;
                return;
            }
            const was = pts.get(e.pointerId);
            if (!was) return;
            const p = local(e);
            if (!dragged && Math.hypot(p.x - start.x, p.y - start.y) < 5 && pts.size === 1) return;
            if (!dragged) { dragged = true; node.setPointerCapture?.(e.pointerId); setMoved(true); node.classList.add("cursor-grabbing"); }
            const g = goal.current;
            if (pts.size === 1) {
                const want = { s: g.s, x: g.x + p.x - was.x, y: g.y + p.y - was.y };
                const got = limit(want);
                if (e.pointerType === "touch" && Math.abs(want.y - got.y) > 0.5) window.scrollBy(0, got.y - want.y);
                go(want, 1, true);
                const t = performance.now(); const dt = Math.max(8, t - vel.t);
                vel = { x: 0.7 * ((p.x - was.x) / dt) + 0.3 * vel.x, y: 0.7 * ((p.y - was.y) / dt) + 0.3 * vel.y, t };
                pts.set(e.pointerId, p);
            } else {
                const other = [...pts.entries()].find(([id]) => id !== e.pointerId)[1];
                const f = Math.hypot(p.x - other.x, p.y - other.y) / Math.max(20, Math.hypot(was.x - other.x, was.y - other.y));
                const a = { x: (was.x + other.x) / 2, y: (was.y + other.y) / 2 };
                const b = { x: (p.x + other.x) / 2, y: (p.y + other.y) / 2 };
                const s = clamp(g.s * f, view.current.min, view.current.max);
                const r = s / g.s;
                go({ s, x: b.x - (a.x - g.x) * r, y: b.y - (a.y - g.y) * r }, 1, true);
                vel = { x: 0, y: 0, t: performance.now() };
                pts.set(e.pointerId, p);
            }
        };
        const onUp = (e) => {
            if (!pts.delete(e.pointerId)) return;
            node.classList.remove("cursor-grabbing");
            if (dragged && !pts.size && performance.now() - vel.t < 60 && Math.hypot(vel.x, vel.y) > 0.15) {
                const g = goal.current;
                go({ s: g.s, x: g.x + vel.x * 260, y: g.y + vel.y * 260 }, 0.09);
            }
        };
        const onTouch = (e) => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); };
        const onLeave = () => { aimed = false; lastXY = null; delete el.current.out.dataset.hover; };
        const swallow = (e) => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } };
        const on = [["wheel", onWheel, { passive: false }], ["pointerdown", onDown], ["pointermove", onMove], ["pointerup", onUp], ["pointercancel", onUp],
            ["pointerleave", onLeave], ["touchstart", onTouch, { passive: false }], ["touchmove", onTouch, { passive: false }], ["click", swallow, true]];
        on.forEach(([t, f, o]) => node.addEventListener(t, f, o));
        return () => on.forEach(([t, f, o]) => node.removeEventListener(t, f, o));
    }, [go, zoomAt, simple]);

    const onDouble = (e) => {
        if (simple || e.target.closest("[data-ui]")) return;
        const r = frame.current.getBoundingClientRect();
        zoomAt(2, e.clientX - r.left, e.clientY - r.top, 0.12);
    };
    const onKey = (e) => {
        if (simple) return;
        const step = 110; const g = goal.current;
        const pan = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[e.key];
        if (pan && zoomed) { e.preventDefault(); go({ s: g.s, x: g.x + pan[0], y: g.y + pan[1] }); }
        else if (e.key === "+" || e.key === "=") middleZoom(1.4);
        else if (e.key === "-") middleZoom(1 / 1.4);
        else if (e.key === "Escape" || e.key === "0") goHome();
    };
    const onMapClick = (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const s = goal.current.s;
        flyTo(WORLD.x + ((e.clientX - r.left) / r.width) * WORLD.w, WORLD.y + ((e.clientY - r.top) / r.height) * WORLD.h, s);
    };

    return (
        <div className={`relative overflow-clip bg-[#C9DDB8] ${visible ? "" : "eco-paused"}`}>
            <div ref={frame} role="group" tabIndex={simple ? -1 : 0} aria-label={simple ? "Illustrated STEMSAGE campus" : "Campus map. Use plus and minus to zoom, arrow keys to move, Escape for the full view."}
                onDoubleClick={onDouble} onKeyDown={onKey} onPointerEnter={() => !simple && setIndoors(true)}
                className={`relative h-[600px] select-none sm:h-[700px] ${simple ? "" : "cursor-grab"} overflow-clip outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-slate-900 lg:h-[clamp(660px,calc(100svh-120px),860px)]`}>

                {/* outside */}
                <div data-part="out" className="eco-scene eco-layer absolute left-0 top-0 origin-top-left">
                    <Layer name="world-back" />
                    <Sprites list={BACK_SPRITES} />
                    <div aria-hidden="true" className="absolute" style={px(VIEW.x, VIEW.y, VIEW.w, VIEW.h)}><InlineSvg name="campus" /></div>
                    <Sprites list={FRONT_SPRITES} />
                    <Layer name="world-front" className="opacity-90" />
                </div>

                {/* inside */}
                <div data-part="inn" aria-hidden="true" className="eco-layer absolute left-0 top-0 origin-top-left">
                    {indoors && <Layer name="inside-floor" />}
                    {indoors && Object.keys(ZONES).map((key) => {
                        const b = zoneBox(key);
                        return <div key={key} data-zone={key} className="absolute" style={px(b.x, b.y, b.w, b.h)}><InlineSvg name={`inside-${key}`} /></div>;
                    })}
                </div>

                <div data-part="sun" className="eco-sun pointer-events-none absolute inset-0" />
                <div data-part="haze" className="pointer-events-none absolute inset-0">
                    <div className="eco-haze absolute inset-x-0 top-0 h-[340px] lg:h-[400px]" />
                    <Cloud className="eco-cloud-a left-[6%] top-[250px] w-24 lg:w-36" />
                    <Cloud className="eco-cloud-b right-[8%] top-[240px] w-20 lg:w-44" />
                    <Cloud className="eco-cloud-b left-[27%] top-[272px] hidden w-24 lg:block" />
                </div>
                <div className="pointer-events-none absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-white to-transparent lg:h-16" />
                <div className="eco-haze-end pointer-events-none absolute inset-x-0 bottom-0 h-24 lg:h-40" />

                {/* names float above the picture at a constant size */}
                <div data-part="hub" className="pointer-events-none absolute left-0 top-0 h-0 w-0">
                    <div className="w-max -translate-x-1/2 -translate-y-1/2">{hub}</div>
                </div>
                {names.map((n) => (
                    <div key={n.id} data-label={n.id} aria-hidden="true" style={{ visibility: "hidden" }} className="pointer-events-none absolute left-0 top-0 whitespace-nowrap">
                        {n.kind === "room" && <span className="block rounded-md bg-white px-2.5 py-1 text-xs font-bold text-slate-900 shadow-md sm:text-[13px]">{n.text}</span>}
                        {n.kind === "wing" && <span className="mb-10 block rounded-md bg-slate-900 px-3.5 py-1.5 text-sm font-extrabold text-white shadow-md">{n.text}</span>}
                        {n.kind === "zone" && (
                            <span className="mb-11 flex items-center gap-2 text-lg font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-red-600 text-xs text-white sm:h-9 sm:w-9 sm:text-sm">{n.no}</span>{n.text}
                            </span>
                        )}
                    </div>
                ))}
                {stages.map((s, i) => (
                    <button key={s.id} type="button" data-label={`pin-${s.id}`} data-pin={s.id} aria-label={`Go to ${s.title}`} onClick={() => flyToStage(s.id)}
                        className="eco-pin after:absolute after:-inset-x-1 after:-inset-y-2 absolute left-0 top-0 flex items-center rounded-full bg-red-600 text-white shadow-lg ring-2 ring-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-900">
                        <span className="relative flex h-6 w-6 items-center justify-center text-[11px] font-extrabold sm:h-9 sm:w-9 sm:text-sm">{i + 1}</span>
                        <span className="relative whitespace-nowrap pr-2.5 text-[11px] font-extrabold sm:pr-4 sm:text-sm">{s.title}</span>
                    </button>
                ))}

                <div data-part="intro" className="pointer-events-none absolute inset-x-0 top-0 px-5 pt-16 text-center sm:pt-20">
                    {heading}
                </div>

                {!simple && (<>
                <p className={`pointer-events-none absolute inset-x-0 bottom-10 text-center transition-opacity duration-500 lg:bottom-12 ${moved ? "opacity-0" : ""}`}>
                    <span className="inline-block rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-800 shadow-lg">
                        Scroll to zoom in, drag to look around
                    </span>
                </p>

                {/* map controls */}
                <div data-ui className="absolute bottom-24 right-4 flex flex-col items-end gap-3 lg:bottom-12 lg:right-8">
                    <button type="button" onClick={goHome} tabIndex={zoomed ? 0 : -1} aria-hidden={!zoomed}
                        className={`rounded-lg bg-white px-3.5 py-2.5 text-sm font-bold text-slate-900 shadow-lg transition-opacity duration-300 hover:text-red-600 ${zoomed ? "" : "pointer-events-none opacity-0"}`}>Full campus</button>
                    <div className="flex flex-col divide-y divide-slate-200 overflow-hidden rounded-lg bg-white shadow-lg">
                        <button type="button" onClick={() => middleZoom(1.7)} aria-label="Zoom in" className="flex h-11 w-11 items-center justify-center text-slate-900 hover:text-red-600"><Plus className="h-5 w-5" /></button>
                        <button type="button" onClick={() => middleZoom(1 / 1.7)} aria-label="Zoom out" className="flex h-11 w-11 items-center justify-center text-slate-900 hover:text-red-600"><Minus className="h-5 w-5" /></button>
                    </div>
                </div>
                <div data-ui data-part="map" aria-hidden="true" onClick={onMapClick}
                    className={`absolute bottom-12 left-8 hidden cursor-pointer overflow-hidden rounded-lg bg-[#C9DDB8] shadow-lg ring-2 ring-white transition-opacity duration-300 lg:block ${zoomed ? "" : "pointer-events-none opacity-0"}`} style={{ width: 176, height: (176 * WORLD.h) / WORLD.w }}>
                    <img src="/images/eco/world-back.svg" alt="" draggable="false" className="absolute inset-0 h-full w-full" />
                    <img src="/images/eco/campus.svg" alt="" draggable="false" className="absolute" style={{ maxWidth: "none", left: `${((VIEW.x - WORLD.x) / WORLD.w) * 100}%`, top: `${((VIEW.y - WORLD.y) / WORLD.h) * 100}%`, width: "50%" }} />
                    <div data-part="mapBox" className="absolute left-0 top-0 rounded-sm border-2 border-red-600 bg-white/25" />
                </div>
                </>)}
            </div>
        </div>
    );
}

export default CampusExplorer;
