import { useEffect, useRef, useState } from "react";
import SectionTitle from "../common/SectionTitle";

/* Real photos from STEMSAGE sessions. Captions say only what the photo shows. */
const MOMENTS = [
    { photo: "hands-up", event: "Atal Lab Summer Camp", text: "Hands up in the middle of a session." },
    { photo: "trainer", event: "Teacher Training", text: "Our trainer explains a model to teachers at their table." },
    { photo: "school-session", event: "School Session", text: "A full room of students with their teachers." },
    { photo: "circuit", event: "Atal Lab Summer Camp", text: "Three students wire up a circuit together." },
    { photo: "presentation", event: "School Session", text: "The whole room follows the presentation." },
    { photo: "camp-guests", event: "Atal Lab Summer Camp", text: "Guests meet the students beside their own models." },
    { photo: "project-book", event: "Atal Lab Summer Camp", text: "Working through a project, one page at a time." },
    { photo: "rope", event: "Atal Lab Summer Camp", text: "Solving a rope puzzle as a team." },
    { photo: "team", event: "School Session", text: "With students after the session." },
];

function SessionMoments() {
    const track = useRef(null);
    const hold = useRef(false);
    const [page, setPage] = useState(0);
    const [pages, setPages] = useState(3);

    const go = (n) => track.current.scrollTo({ left: n * track.current.clientWidth, behavior: "smooth" });

    useEffect(() => {
        const el = track.current;
        const read = () => {
            setPages(Math.max(1, Math.round(el.scrollWidth / el.clientWidth)));
            setPage(Math.round(el.scrollLeft / el.clientWidth));
        };
        const ro = new ResizeObserver(read);
        ro.observe(el);
        el.addEventListener("scroll", read, { passive: true });
        return () => { ro.disconnect(); el.removeEventListener("scroll", read); };
    }, []);

    // moves on by itself, but never while someone is using it or has asked for less motion
    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
        const t = setInterval(() => { if (!hold.current && !document.hidden) go((page + 1) % pages); }, 5000);
        return () => clearInterval(t);
    }, [page, pages]);

    const pause = () => { hold.current = true; };
    const resume = () => { hold.current = false; };

    return (
        <section className="overflow-hidden bg-slate-50 px-5 py-16 sm:px-8 sm:py-24" onPointerEnter={pause} onPointerLeave={resume} onFocus={pause} onBlur={resume}>
            <div className="mx-auto max-w-7xl">
                <SectionTitle before="Moments From" red="Our Sessions" text="Real classrooms, real students and teachers." />

                <ul ref={track} tabIndex={0} aria-label="Photos from our sessions" className="relative -mx-2.5 mt-10 flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] sm:mt-14 [&::-webkit-scrollbar]:hidden">
                    {MOMENTS.map((m) => (
                        <li key={m.photo} className="w-full shrink-0 snap-start px-2.5 sm:w-1/2 lg:w-1/3">
                            <img src={`/images/moments/${m.photo}.webp`} alt="" width="1000" height="750" loading="lazy" className="aspect-[4/3] w-full rounded-2xl object-cover" />
                            <p className="mt-5 text-sm font-bold text-red-600">{m.event}</p>
                            <p className="mt-1.5 text-balance text-lg font-bold leading-snug text-slate-900">{m.text}</p>
                        </li>
                    ))}
                </ul>

                <div className="mt-6 flex justify-center">
                    {Array.from({ length: pages }, (_, i) => (
                        <button key={i} type="button" onClick={() => go(i)} aria-label={`Photos, page ${i + 1} of ${pages}`} aria-current={i === page} className="group flex h-11 min-w-6 items-center justify-center px-1">
                            <span className={`h-2.5 rounded-full transition-all duration-300 ${i === page ? "w-7 bg-navy-900" : "w-2.5 bg-slate-300 group-hover:bg-slate-500"}`} />
                        </button>
                    ))}
                </div>
            </div>
        </section>
    );
}

export default SessionMoments;
