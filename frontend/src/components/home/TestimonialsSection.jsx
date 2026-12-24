import { useRef, useState } from "react";
import { Play } from "lucide-react";
import SectionTitle from "../common/SectionTitle";

/* Real people from a STEMSAGE workshop, with subtitles in the video. Add a clip only with
   the written permission of the person, and of a parent for a child. No names of children. */
const VOICES = [
    { id: "student-2", quote: "We still remember all of it. You can ask us even now.", who: "Student" },
    { id: "parent-student", quote: "He explained every part in the kit properly, and I understood it all.", who: "Parent and student" },
    { id: "student-1", quote: "This 10-day workshop went really well.", who: "Student" },
];

function Voice({ voice, open, onOpen }) {
    const video = useRef(null);
    return (
        <li className="w-[86%] shrink-0 snap-center overflow-hidden rounded-2xl border-2 border-slate-300 bg-white sm:w-[calc(50%-10px)] sm:snap-start lg:w-auto lg:shrink">
            <div className="relative aspect-square bg-navy-900">
                <video
                    ref={video}
                    src={`/videos/${voice.id}.mp4`}
                    poster={`/videos/${voice.id}.webp`}
                    preload="none"
                    playsInline
                    controls={open}
                    onPlay={(e) => {
                        // only one voice at a time
                        document.querySelectorAll("#testimonials video").forEach((v) => v !== e.currentTarget && v.pause());
                        onOpen();
                    }}
                    className="h-full w-full object-cover"
                />
                {!open && (
                    <button type="button" onClick={() => video.current.play()} aria-label={`Play video: ${voice.who}, "${voice.quote}"`} className="group absolute inset-0 flex items-end p-4">
                        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-red-600 text-white shadow-lg transition-colors group-hover:bg-red-700">
                            <Play className="ml-1 h-6 w-6 fill-current" aria-hidden="true" />
                        </span>
                    </button>
                )}
            </div>
            <div className="p-5 sm:p-6">
                <p className="text-balance text-lg font-bold leading-snug text-slate-900">“{voice.quote}”</p>
                <p className="mt-2 text-[15px] text-slate-600">{voice.who}, 10-day robotics workshop</p>
            </div>
        </li>
    );
}

function TestimonialsSection() {
    const [open, setOpen] = useState({});
    return (
        <section id="testimonials" className="band-y overflow-hidden bg-mist">
            <div className="band-x">
                <SectionTitle before="In Their" red="Own Words" text="Students and a parent, in Hindi and Marathi with English subtitles." />
                <ul tabIndex={0} aria-label="Video testimonials" className="band-gap -mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:px-0 lg:grid lg:grid-cols-3 [&::-webkit-scrollbar]:hidden">
                    {VOICES.map((v) => <Voice key={v.id} voice={v} open={Boolean(open[v.id])} onOpen={() => setOpen((o) => ({ ...o, [v.id]: true }))} />)}
                </ul>
            </div>
        </section>
    );
}

export default TestimonialsSection;
