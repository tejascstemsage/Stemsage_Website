import { useSearchParams } from "react-router-dom";
import FutureMakerSlide from "./hero/FutureMakerSlide";
import ThinkBuildSlide from "./hero/ThinkBuildSlide";
import ConnectIndustrySlide from "./hero/ConnectIndustrySlide";
import ConnectIndustryPhotoSlide from "./hero/ConnectIndustryPhotoSlide";

/* ============================================================
   HERO — slides are being designed one by one.
   For review, open a slide with ?hero=1, ?hero=2 ...
   (How the finished slides rotate will be decided once all
   4 are approved.)
   ============================================================ */
const SLIDES = {
    1: FutureMakerSlide,
    2: ThinkBuildSlide,
    3: ConnectIndustrySlide,
    "3b": ConnectIndustryPhotoSlide, // photo version of slide 3, for comparison
};

const TICKER_ITEMS = [
    "Electronics", "Internet of Things", "Robotics", "3D Printing",
    "Drones", "Space Science", "STEM", "Workshops", "Bootcamps",
    "STEM Labs", "Robotics Lab", "Innovation Labs", "Design Thinking Lab",
    "Teacher Capacity Building Program", "Mobile Lab", "Programming",
    "Competitions", "Educational Kits", "Yearlong Curriculum", "21st Century Skills",
];

function HeroSection() {
    const [params] = useSearchParams();
    const Slide = SLIDES[params.get("hero")] || SLIDES[1];

    return (
        <section className="relative w-full overflow-hidden bg-white" aria-label="STEMSAGE highlights">
            {/* Grid background (brand pattern) */}
            <div
                className="pointer-events-none absolute inset-0 opacity-60"
                style={{
                    backgroundImage:
                        "radial-gradient(circle, #d4d4d8 2.5px, transparent 3px), linear-gradient(#ececf0 1px, transparent 1px), linear-gradient(90deg, #ececf0 1px, transparent 1px)",
                    backgroundSize: "64px 64px",
                    backgroundPosition: "-32px -32px, 0 0, 0 0",
                    maskImage: "linear-gradient(to right, black 35%, transparent 75%)",
                    WebkitMaskImage: "linear-gradient(to right, black 35%, transparent 75%)",
                }}
            />

            <Slide />

            {/* ---------- TECHNOLOGY STRIP (separator) — navy with red dots ---------- */}
            <div className="relative w-full overflow-hidden whitespace-nowrap bg-navy-900 py-[11px]">
                <div className="hero-ticker-track inline-flex">
                    {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
                        <span
                            key={idx}
                            className="inline-flex items-center px-[18px] text-[13px] font-bold uppercase tracking-[0.05em] text-white"
                            aria-hidden={idx >= TICKER_ITEMS.length}
                        >
                            {item}
                            <span className="ml-[18px] text-[10px] text-red-400">●</span>
                        </span>
                    ))}
                </div>
            </div>

            <style>{`
                @keyframes heroTicker { from { transform: translateX(0); } to { transform: translateX(-50%); } }
                .hero-ticker-track { animation: heroTicker 35s linear infinite; will-change: transform; }
                .hero-ticker-track:hover { animation-play-state: paused; }
                @media (prefers-reduced-motion: reduce) { .hero-ticker-track { animation: none; } }
            `}</style>
        </section>
    );
}

export default HeroSection;
