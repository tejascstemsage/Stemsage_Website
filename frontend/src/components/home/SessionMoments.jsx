import { useEffect, useRef, useState } from "react";
import SectionTitle from "../common/SectionTitle";

/* Real photos from STEMSAGE sessions. Captions say only what the photo shows;
   places and months come from the event folders in the STEMSAGE Drive. */
const MILITARY = "Mukeshbhai R. Patel Military School, April 2023";
const RCP = "R. C. Patel Secondary School, Shirpur";
const MOMENTS = [
    { photo: "ai-camp", event: "Summer Camp", text: "Our trainer shows block coding on the big screen.", where: "H. R. Patel School, April 2026" },
    { photo: "circuit", event: "Robotics Summer Camp", text: "Three students wire up a circuit together.", where: MILITARY },
    { photo: "orientation", event: "Orientation Program", text: "Teachers and our team open the program in the Atal Tinkering Lab.", where: `${RCP}, August 2026` },
    { photo: "bootcamp", event: "Robotics Bootcamp", text: "Fitting the motors on a robot base.", where: "Madari Veda, Pune, May 2023" },
    { photo: "trainer", event: "Teacher Training", text: "Our trainer explains a model to teachers at their table.", where: "Bhekrai Mata, April 2026" },
    { photo: "robots", event: "Robotics Summer Camp", text: "Students drive their robots on the test floor.", where: MILITARY },
    { photo: "led-lesson", event: "ATL Summer Camp", text: "A lesson on how an LED lets current through.", where: `${RCP}, June 2022` },
    { photo: "hands-up", event: "Robotics Summer Camp", text: "Hands up in the middle of a session.", where: MILITARY },
    { photo: "computer-vision", event: "Computer Vision Camp", text: "Students try computer vision on the lab computers.", where: `${RCP}, April 2026` },
    { photo: "students-explain", event: "ATL Summer Camp", text: "Students talk an idea through together.", where: "H. R. Patel School, May 2026" },
    { photo: "printing", event: "Orientation Program", text: "A full room learns about 3D printing.", where: `${RCP}, August 2026` },
    { photo: "camp-guests", event: "Robotics Summer Camp", text: "Guests meet the students beside their own models.", where: MILITARY },
];

function SessionMoments() {
    const track = useRef(null);
    const hold = useRef(false);
    const [page, setPage] = useState(0);
    const [pages, setPages] = useState(4);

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
                            <p className="mt-1.5 text-[15px] leading-snug text-slate-600">{m.where}</p>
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
