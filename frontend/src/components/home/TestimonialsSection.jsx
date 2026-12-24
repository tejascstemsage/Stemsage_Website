import { useRef, useState } from "react";
import { Play } from "lucide-react";
import SectionTitle from "../common/SectionTitle";

/* A wall of real voices and photos from one class: three videos, three quotes and four
   photos. Quotes are the people's own words from the videos, in English. Add a person only
   with written permission (a parent's for a child), and never with a child's name. */
const CELL = "relative overflow-hidden rounded-2xl w-[78%] h-[340px] shrink-0 snap-center sm:w-auto sm:h-auto sm:min-h-[300px]";
const WALL = [
    { type: "video", id: "student-2", who: "Student", place: "lg:col-start-1 lg:row-start-1" },
    { type: "quote", text: "The children got to learn so much, and Sir guided them very well.", who: "Parent", look: "bg-white text-slate-900 border-2 border-slate-300", place: "lg:col-start-2 lg:row-start-1" },
    { type: "photo", id: "led-circuit", text: "Their LED circuit lights up.", place: "sm:col-span-2 lg:col-start-1 lg:row-start-2" },
    { type: "photo", id: "smart-dustbin", text: "Testing a smart dustbin for dry and wet waste.", place: "sm:row-span-2 lg:col-start-3 lg:row-start-1", focus: "object-[30%_100%]" },
    { type: "video", id: "parent-student", who: "Parent and student", place: "lg:col-start-4 lg:row-start-1" },
    { type: "quote", text: "Arduino, breadboard, LDR, IR receiver, transmitter… we learnt all of it.", who: "Student", look: "bg-navy-900 text-white", place: "lg:col-start-4 lg:row-start-2" },
    { type: "quote", text: "He made it fun, and that is how we learnt.", who: "Student", look: "bg-red-600 text-white", place: "lg:col-start-1 lg:row-start-3" },
    { type: "video", id: "student-1", who: "Student", place: "lg:col-start-3 lg:row-start-3" },
    { type: "photo", id: "rock-paper-scissors", text: "Showing their Rock, Paper, Scissors game.", place: "lg:col-start-2 lg:row-start-3" },
    { type: "photo", id: "smart-window", text: "Getting the Smart Window ready.", place: "lg:col-start-4 lg:row-start-3" },
];

function Video({ item }) {
    const video = useRef(null);
    const [open, setOpen] = useState(false);
    return (
        <li className={`${CELL} bg-navy-900 ${item.place}`}>
            <video
                ref={video}
                src={`/videos/${item.id}.mp4`}
                poster={`/videos/${item.id}.webp`}
                preload="none"
                playsInline
                controls={open}
                onPlay={(e) => {
                    // only one voice at a time
                    document.querySelectorAll("#testimonials video").forEach((v) => v !== e.currentTarget && v.pause());
                    setOpen(true);
                }}
                className={`absolute inset-0 h-full w-full ${open ? "object-contain" : "object-cover"}`}
            />
            {!open && (
                <button type="button" onClick={() => video.current.play()} aria-label={`Play video: ${item.who}`} className="group absolute inset-0 flex items-end gap-3 bg-gradient-to-t from-black/70 via-black/0 to-black/0 p-5 text-left">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-red-600 text-white transition-colors group-hover:bg-red-700">
                        <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" />
                    </span>
                    <span className="pb-3 text-base font-bold text-white">{item.who}</span>
                </button>
            )}
        </li>
    );
}

const Quote = ({ item }) => (
    <li className={`${CELL} flex flex-col justify-between p-6 ${item.look} ${item.place}`}>
        <p className="text-balance -indent-[0.45em] text-xl font-bold leading-snug xl:text-2xl xl:leading-snug">“{item.text}”</p>
        <p className="mt-6 text-[15px] font-semibold opacity-85">{item.who}</p>
    </li>
);

const Photo = ({ item }) => (
    <li className={`${CELL} bg-slate-200 ${item.place}`}>
        <img src={`/images/voices/${item.id}.webp`} alt="" loading="lazy" className={`absolute inset-0 h-full w-full object-cover ${item.focus ?? ""}`} />
        <p className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-black/0 p-5 pt-16 text-balance text-base font-bold leading-snug text-white">{item.text}</p>
    </li>
);

const CARDS = { video: Video, quote: Quote, photo: Photo };

function TestimonialsSection() {
    return (
        <section id="testimonials" className="band-y overflow-hidden bg-mist">
            <div className="band-x">
                <SectionTitle before="In Their" red="Own Words" text="Two students, and a mother with her son, from our Arduino Master Class." />
                <ul aria-label="Videos, quotes and photos from the class" className="band-gap -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-4 [&::-webkit-scrollbar]:hidden">
                    {WALL.map((item) => { const Card = CARDS[item.type]; return <Card key={item.id || item.text} item={item} />; })}
                </ul>
            </div>
        </section>
    );
}

export default TestimonialsSection;
