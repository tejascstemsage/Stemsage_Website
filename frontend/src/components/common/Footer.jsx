import { Link } from "react-router-dom";
import { EMAIL, OFFICES, PHONE, SOCIALS } from "../../data/company";

const COLUMNS = [
    { title: "Explore", links: [["Services", "/services"], ["Products", "/store"], ["Courses", "/courses"], ["Book a Demo", "/#book-demo"]] },
    { title: "Company", links: [["About", "/about"], ["News & Highlights", "/news"], ["Gallery", "/gallery"], ["Blog", "/forum"], ["Contact", "/contact"]] },
];
const HEAD = "text-base font-bold text-white!";
const LINK = "underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:text-white focus-visible:underline";

function Footer() {
    return (
        <footer className="border-t-4 border-red-600 bg-navy-900 text-slate-300">
            <div className="band-x pb-8 pt-14 lg:pt-16">
                <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[1.15fr_1fr]">
                    <div>
                        <Link to="/" className="inline-flex items-center gap-3" aria-label="STEMSAGE home">
                            <img src="/images/logo.png" alt="" className="h-12 w-12 object-contain" />
                            <span className="text-3xl font-extrabold tracking-tight text-white">STEMSAGE</span>
                        </Link>
                        <p className="mt-5 max-w-md text-base leading-relaxed">Hands-on STEM, robotics and AI learning for schools, colleges and teachers.</p>
                        <p className="mt-8">
                            <a href={PHONE.href} className="block w-max text-3xl font-extrabold tracking-tight text-white underline-offset-8 hover:underline sm:text-4xl">{PHONE.label}</a>
                            <a href={EMAIL.href} target="_blank" rel="noopener noreferrer" className={`mt-3 inline-block text-lg font-semibold ${LINK}`}>{EMAIL.label}</a>
                        </p>
                    </div>
                    <div className="grid grid-cols-2 gap-8">
                        {COLUMNS.map((c) => (
                            <nav key={c.title} aria-label={c.title}>
                                <h2 className={HEAD}>{c.title}</h2>
                                <ul className="mt-4 space-y-3 text-base">{c.links.map(([label, to]) => <li key={label}><Link to={to} className={LINK}>{label}</Link></li>)}</ul>
                            </nav>
                        ))}
                    </div>
                </div>

                <ul className="mt-12 grid gap-x-10 gap-y-7 border-t border-white/20 pt-8 md:grid-cols-3">
                    {OFFICES.map((o) => (
                        <li key={o.city}>
                            <h2 className={HEAD}>{o.city}</h2>
                            <address className="mt-1.5 max-w-xs text-[15px] not-italic leading-relaxed">{o.address}</address>
                        </li>
                    ))}
                </ul>

                <div className="mt-10 flex flex-col gap-4 border-t border-white/20 pt-6 text-sm sm:flex-row sm:items-center sm:justify-between">
                    <p>© {new Date().getFullYear()} STEMSAGE Techworld LLP</p>
                    {SOCIALS.length > 0 && (
                        <ul className="flex flex-wrap gap-x-7 gap-y-2 font-semibold">
                            {SOCIALS.map((s) => <li key={s.name}><a href={s.href} target="_blank" rel="noopener noreferrer" className={LINK}>{s.name}</a></li>)}
                        </ul>
                    )}
                </div>
            </div>
        </footer>
    );
}

export default Footer;
