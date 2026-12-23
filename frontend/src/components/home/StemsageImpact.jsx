import { Link } from "react-router-dom";
import SectionTitle from "../common/SectionTitle";
import impactPhoto from "../../assets/stemsage_impact.jpg";

// Icons for each stat card
const SchoolIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6" stroke="currentColor" strokeWidth={1.8}>
        <path d="M3 21h18M9 21V10.5M15 21V10.5M3 10.5l9-7.5 9 7.5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="9" y="14" width="6" height="7" rx="1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const StudentsIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6" stroke="currentColor" strokeWidth={1.8}>
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="9" cy="7" r="4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const TeachersIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6" stroke="currentColor" strokeWidth={1.8}>
        <rect x="2" y="3" width="20" height="14" rx="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M8 21h8M12 17v4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M7 9h2M11 9h6M7 12h4M15 12h2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const WorkshopIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6" stroke="currentColor" strokeWidth={1.8}>
        <rect x="3" y="4" width="18" height="16" rx="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M3 9h18M9 4v5M15 4v5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M7 14h4M7 17h6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const CitiesIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6" stroke="currentColor" strokeWidth={1.8}>
        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="12" cy="9" r="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);


const impactStats = [
    {
        id: "schools",
        icon: SchoolIcon,
        stat: "20+",
        label: "Schools Empowered",
        color: "text-red-600",
        bg: "bg-red-50",
        border: "border-red-100",
    },
    {
        id: "students",
        icon: StudentsIcon,
        stat: "50,000+",
        label: "Students Trained",
        color: "text-red-600",
        bg: "bg-red-50",
        border: "border-red-100",
    },
    {
        id: "teachers",
        icon: TeachersIcon,
        stat: "200+",
        label: "Teachers Trained",
        color: "text-slate-700",
        bg: "bg-slate-50",
        border: "border-slate-100",
    },
    {
        id: "workshops",
        icon: WorkshopIcon,
        stat: "30+",
        label: "Workshops Conducted",
        color: "text-slate-700",
        bg: "bg-slate-50",
        border: "border-slate-100",
    },
    {
        id: "cities",
        icon: CitiesIcon,
        stat: "10+",
        label: "Cities Covered",
        color: "text-red-600",
        bg: "bg-red-50",
        border: "border-red-100",
    },
];

function StemsageImpact() {
    return (
        <section className="band-y overflow-hidden bg-white">
            <div className="band-x">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">

                    {/* ── LEFT COLUMN ── */}
                    <div className="flex flex-col gap-8">

                        {/* Heading */}
                        <SectionTitle align="left" before="A Growing Network of" red="Ideas, Innovation & Impact" after="Across the Nation" />

                        {/* Stats Grid */}
                        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 max-lg:[&>:last-child]:col-span-2">
                            {impactStats.map((item) => {
                                const IconComponent = item.icon;
                                return (
                                    <div
                                        key={item.id}
                                        className={`group flex flex-row items-center gap-3 p-3.5 rounded-2xl border ${item.bg} ${item.border} transition-all duration-300 hover:-translate-y-1 hover:shadow-md h-full`}
                                    >
                                        {/* Icon — left side */}
                                        <span className={`inline-flex items-center justify-center shrink-0 w-9 h-9 rounded-xl ${item.bg} border ${item.border} ${item.color}`}>
                                            <IconComponent />
                                        </span>
                                        {/* Text — right side */}
                                        <div className="flex flex-col gap-0.5 min-w-0">
                                            <span className={`text-xl font-extrabold ${item.color} leading-none`}>
                                                {item.stat}
                                            </span>
                                            <span className="text-xs font-bold text-slate-800 leading-snug">
                                                {item.label}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <Link to="/#book-demo" className="self-start rounded-lg bg-red-600 px-8 py-4 text-base font-bold text-white transition-colors hover:bg-red-700">
                            Bring STEMSAGE to Your School
                        </Link>
                    </div>

                    {/* ── RIGHT COLUMN — Image ── */}
                    <div>
                        {/* Photo */}
                        <div className="overflow-hidden rounded-2xl">
                            <img
                                src={impactPhoto}
                                alt="Students and teachers engaged in STEM hands-on learning"
                                className="w-full h-auto object-cover"
                            />
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
}

export default StemsageImpact;

