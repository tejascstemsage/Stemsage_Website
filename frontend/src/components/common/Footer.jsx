import { Link } from "react-router-dom";
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaWhatsapp, FaYoutube } from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import { EMAIL, OFFICES, PHONE, SOCIALS } from "../../data/company";
import { POLICIES } from "../../data/policies";

const COLUMNS = [
    { title: "Explore", links: [["Services", "/services"], ["Products", "/store"], ["Courses", "/courses"], ["Gallery", "/gallery"]] },
    { title: "Company", links: [["About", "/about"], ["News & Highlights", "/news"], ["Blog", "/blog"], ["Contact", "/contact"]] },
    { title: "Useful Links", links: [["Your Orders", "/orders"], ["My Account", "/profile"], ["Book a Demo", "/#book-demo"], ["Write for Our Blog", "/blog/write"], ["What People Say", "/#testimonials"]] },
];
const ICONS = { Instagram: FaInstagram, YouTube: FaYoutube, WhatsApp: FaWhatsapp, Facebook: FaFacebookF, LinkedIn: FaLinkedinIn };
const HEAD = "text-base font-bold text-white!";
const LINK = "underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:text-white focus-visible:underline";

function Footer() {
    const { isAuthenticated } = useAuth();
    const goTo = (to) => (to === "/profile" && !isAuthenticated ? "/login" : to);
    return (
        <footer className="border-t-4 border-red-600 bg-navy-900 text-slate-300">
            <div className="band-x pb-8 pt-14 lg:pt-16">
                <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[1fr_1.35fr]">
                    <div>
                        <Link to="/" className="tap inline-flex items-center gap-3" aria-label="STEMSAGE home">
                            <img src="/images/logo.png" alt="" className="h-12 w-12 object-contain" />
                            <span className="text-3xl font-extrabold tracking-tight text-white">STEMSAGE</span>
                        </Link>
                        <p className="mt-5 max-w-md text-base leading-relaxed">Hands-on STEM, robotics and AI learning for schools, colleges and teachers.</p>
                        <p className="mt-8">
                            <a href={PHONE.href} className="block w-max text-3xl font-extrabold tracking-tight text-white underline-offset-8 hover:underline sm:text-4xl">{PHONE.label}</a>
                            <a href={EMAIL.href} target="_blank" rel="noopener noreferrer" className={`tap mt-3 inline-block text-lg font-semibold ${LINK}`}>{EMAIL.label}</a>
                        </p>
                        <ul className="mt-7 flex gap-3">
                            {SOCIALS.map(({ name, href }) => {
                                const Icon = ICONS[name];
                                return (
                                    <li key={name}>
                                        <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`STEMSAGE on ${name}`}
                                            className="flex h-12 w-12 items-center justify-center rounded-lg border-2 border-white/35 text-white transition-colors hover:border-red-600 hover:bg-red-600 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-white">
                                            <Icon size={21} aria-hidden="true" />
                                        </a>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                    <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3">
                        {COLUMNS.map((c) => (
                            <nav key={c.title} aria-label={c.title}>
                                <h2 className={HEAD}>{c.title}</h2>
                                <ul className="mt-4 space-y-4 text-base sm:space-y-3">{c.links.map(([label, to]) => <li key={label}><Link to={goTo(to)} className={`tap ${LINK}`}>{label}</Link></li>)}</ul>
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

                <div className="mt-10 flex flex-col-reverse gap-x-10 gap-y-6 border-t border-white/20 pt-6 text-sm lg:flex-row lg:items-center lg:justify-between">
                    <p>© {new Date().getFullYear()} STEMSAGE Techworld LLP</p>
                    <nav aria-label="Policies"><ul className="flex flex-wrap gap-x-7 gap-y-4">{POLICIES.map((p) => <li key={p.path}><Link to={p.path} className={`tap ${LINK}`}>{p.label}</Link></li>)}</ul></nav>
                </div>
            </div>
        </footer>
    );
}

export default Footer;
