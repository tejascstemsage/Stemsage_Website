import { useRef, useState } from "react";
import { Play } from "lucide-react";
import SectionTitle from "../common/SectionTitle";
import { useVoices } from "../../hooks/useContent";

/* A wall of real voices and photos: videos, quotes and photos, edited in the admin
   panel. Items fill the wall in their order; "wide" and "tall" photos take two places.
   Add a person only with written permission (a parent's for a child), and never with a
   child's name. */
const CELL = "relative overflow-hidden rounded-2xl w-[78%] h-[340px] shrink-0 snap-center sm:w-auto sm:h-auto sm:min-h-[300px]";
const SHAPE = { wide: "sm:col-span-2", tall: "sm:row-span-2" };
const LOOKS = ["bg-white text-slate-900 border-2 border-slate-300", "bg-navy-900 text-white", "bg-red-600 text-white"];
const FOCUS = { "/images/voices/smart-dustbin.webp": "30% 100%" };

function Video({ item }) {
    const video = useRef(null);
    const [open, setOpen] = useState(false);
    return (
        <li className={`${CELL} bg-navy-900 ${SHAPE[item.shape] ?? ""}`}>
            <video
                ref={video}
                src={item.video}
                poster={item.image ?? undefined}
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
    <li className={`${CELL} flex flex-col justify-between p-6 ${item.look} ${SHAPE[item.shape] ?? ""}`}>
        <p className="text-balance -indent-[0.45em] text-xl font-bold leading-snug xl:text-2xl xl:leading-snug">“{item.text}”</p>
        <p className="mt-6 text-[15px] font-semibold opacity-85">{item.who}</p>
    </li>
);

const Photo = ({ item }) => (
    <li className={`${CELL} bg-slate-200 ${SHAPE[item.shape] ?? ""}`}>
        <img src={item.image} alt="" loading="lazy" style={{ objectPosition: FOCUS[item.image] }} className="absolute inset-0 h-full w-full object-cover" />
        <p className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-black/0 p-5 pt-16 text-balance text-base font-bold leading-snug text-white">{item.text}</p>
    </li>
);

const CARDS = { video: Video, text: Quote, photo: Photo };

function TestimonialsSection() {
    const voices = useVoices();
    if (!voices.length) return null;
    const quotes = voices.filter((v) => v.type === "text");
    return (
        <section id="testimonials" className="band-y scroll-mt-[71px] overflow-hidden bg-mist">
            <div className="band-x">
                <SectionTitle before="In Their" red="Own Words" text="From the students and parents in our classes." />
                <ul aria-label="Videos, quotes and photos from our classes" className="band-gap -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:grid-flow-row-dense lg:grid-cols-4 [&::-webkit-scrollbar]:hidden">
                    {voices.map((item) => { const Card = CARDS[item.type]; return <Card key={item.id} item={{ ...item, look: LOOKS[quotes.indexOf(item) % LOOKS.length] }} />; })}
                </ul>
            </div>
        </section>
    );
}

export default TestimonialsSection;
