import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigationType } from "react-router-dom";
import { ChevronDown, CircleUser, Menu, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { PHONE } from "../../data/company";
import { NAV, NEWS_LINKS } from "../../data/navigation";
import { useCourses, useProducts, useServices } from "../../hooks/useContent";

const LINK = "font-bold text-slate-900 underline-offset-4 hover:text-red-600 hover:underline";

/* ---------- What opens under the header on a laptop ---------- */
function TextLinks({ links }) {
    return (
        <ul className="grid grid-cols-3 gap-x-12 gap-y-7">
            {links.map((l) => (
                <li key={l.label}>
                    <Link to={l.to} className="group block">
                        <span className="text-lg font-bold tracking-tight text-slate-900 underline-offset-4 group-hover:text-red-600 group-hover:underline">{l.label}</span>
                        <span className="mt-1 block text-[15px] leading-snug text-slate-600">{l.text}</span>
                    </Link>
                </li>
            ))}
        </ul>
    );
}

function ProductLinks({ links }) {
    return (
        <ul className="grid grid-cols-6 gap-5">
            {links.slice(0, 6).map((p) => (
                <li key={p.slug}>
                    <Link to={p.to} className="group block">
                        <span className="block overflow-hidden rounded-xl bg-[#FDECEB]">
                            <img src={p.photo.small} alt="" className={`aspect-[9/4] w-full transition-transform duration-300 group-hover:scale-105 ${p.photo.ready ? "object-cover" : "object-contain"}`} />
                        </span>
                        <span className="mt-3 block text-base font-bold leading-snug tracking-tight text-slate-900 underline-offset-4 group-hover:text-red-600 group-hover:underline">{p.label}</span>
                    </Link>
                </li>
            ))}
        </ul>
    );
}

function CourseLinks({ groups }) {
    return (
        <div className="grid grid-cols-5 gap-x-10 gap-y-8">
            {groups.map((g) => (
                <div key={g.title}>
                    <p className="text-sm font-bold text-red-600">{g.title}</p>
                    <ul className="mt-3 space-y-2.5">
                        {g.links.map((l) => <li key={l.label}><Link to={l.to} state={l.state} className="block text-base font-semibold leading-snug text-slate-800 underline-offset-4 hover:text-red-600 hover:underline">{l.label}</Link></li>)}
                    </ul>
                </div>
            ))}
        </div>
    );
}

/* What each menu holds, from the same admin content as the pages. */
function useMenus() {
    const services = useServices().map((s) => ({ label: s.title, text: s.menuText, to: `/services#${s.id}` }));
    const products = useProducts();
    const { groups } = useCourses();
    const items = products.filter((p) => p.home).map((p) => ({ label: p.short, slug: p.slug, photo: p.photo, to: `/store#${p.slug}` }));
    const main = products.filter((p) => p.course).map((p) => ({ label: p.title, to: `/courses#${p.slug}` }));
    const courses = [{ title: "Main Programs", links: main }, ...groups].filter((g) => g.links.length);
    return {
        panels: { services: <TextLinks links={services} />, products: <ProductLinks links={items} />, courses: <CourseLinks groups={courses} />, news: <TextLinks links={NEWS_LINKS} /> },
        phone: { services, products: items, courses: courses.flatMap((g) => g.links), news: NEWS_LINKS },
    };
}

function Header() {
    const menus = useMenus();
    const { isAuthenticated, user } = useAuth();
    const { pathname, hash, key, state } = useLocation();
    const stay = Boolean(state?.stay); // tabs change the address, but not the place on the page
    const how = useNavigationType();
    // What is open belongs to the page it was opened on (its location key). After any
    // navigation the key no longer matches, so every menu is closed, even if a slow
    // mouse timer from the old page fires late.
    const [menu, setMenu] = useState({ key: null, panel: null, phone: false });
    const { panel: open, phone: phoneMenu } = menu.key === key ? menu : { panel: null, phone: false };
    const timer = useRef(null);
    const bar = useRef(null);

    useEffect(() => () => clearTimeout(timer.current), [key]);
    const closeAll = () => setMenu({ key: null, panel: null, phone: false });

    // a new page starts at the top; the browser's Back button keeps its place
    useEffect(() => { if (!hash && !stay && how !== "POP") window.scrollTo({ top: 0, behavior: "instant" }); }, [pathname, hash, how, key, stay]);

    // links such as /services#lab go to that item (the demo section handles its own link)
    useEffect(() => {
        if (!hash || hash === "#book-demo") return undefined;
        const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" }), 120);
        return () => clearTimeout(t);
    }, [pathname, hash, key]);

    useEffect(() => {
        document.body.style.overflow = phoneMenu ? "hidden" : "";
        return () => { document.body.style.overflow = ""; };
    }, [phoneMenu]);
    useEffect(() => {
        const wide = window.matchMedia("(min-width: 1024px)");
        const change = () => setMenu({ key: null, panel: null, phone: false });
        wide.addEventListener("change", change);
        return () => wide.removeEventListener("change", change);
    }, []);
    useEffect(() => {
        if (!open && !phoneMenu) return undefined;
        const esc = (e) => { if (e.key === "Escape") setMenu({ key: null, panel: null, phone: false }); };
        const outside = (e) => { if (!bar.current?.contains(e.target)) setMenu({ key: null, panel: null, phone: false }); };
        document.addEventListener("keydown", esc);
        document.addEventListener("pointerdown", outside);
        return () => { document.removeEventListener("keydown", esc); document.removeEventListener("pointerdown", outside); };
    }, [open, phoneMenu]);

    // a short wait, so the panel does not flash when the mouse only passes by
    const hover = (e, value, ms) => {
        if (e.pointerType !== "mouse" || phoneMenu) return;
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setMenu({ key, panel: value, phone: false }), ms);
    };
    const press = (value) => { clearTimeout(timer.current); setMenu({ key, panel: value, phone: phoneMenu }); };

    const isHere = (n) => pathname === n.to || n.also?.some((p) => pathname === p || pathname.startsWith(`${p}/`));
    const panel = NAV.find((n) => n.panel && n.panel === open);
    const account = isAuthenticated ? { to: "/profile", label: "My Profile" } : { to: "/login", label: "Sign In" };

    return (
        <header ref={bar} onPointerLeave={(e) => hover(e, null, 180)} className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white">
            <div className="band-x flex h-16 items-center justify-between gap-4 lg:h-[72px]">
                <Link to="/" aria-label="STEMSAGE home" className="flex shrink-0 items-center gap-2.5">
                    <img src="/images/logo.png" alt="" className="h-9 w-auto object-contain lg:h-10" />
                    <span className="text-xl font-extrabold leading-none tracking-tight text-slate-900 lg:text-[22px]">STEMSAGE</span>
                </Link>

                <nav aria-label="Main" className="hidden h-full lg:block">
                    <ul className="flex h-full items-stretch gap-4 xl:gap-9">
                        {NAV.map((n) => {
                            const on = Boolean(n.panel) && open === n.panel;
                            const here = isHere(n) && !open;
                            return (
                                <li key={n.label} onPointerEnter={(e) => hover(e, n.panel ?? null, 90)}
                                    className={`flex items-center border-b-[3px] pt-[3px] transition-colors ${here || on ? "border-red-600" : "border-transparent"}`}>
                                    <Link to={n.to} aria-current={pathname === n.to ? "page" : undefined}
                                        className={`flex h-full items-center text-base font-semibold transition-colors hover:text-red-600 ${here || on ? "text-red-600" : "text-slate-800"}`}>{n.label}</Link>
                                    {n.panel && (
                                        <button type="button" aria-label={`${n.label} menu`} aria-expanded={on} onClick={() => press(on ? null : n.panel)}
                                            className="-mr-2 flex h-9 w-7 cursor-pointer items-center justify-center text-slate-500 hover:text-red-600">
                                            <ChevronDown size={16} className={`transition-transform duration-200 ${on ? "rotate-180" : ""}`} />
                                        </button>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                <div className="hidden items-center gap-3 lg:flex">
                    <Link to={account.to} aria-label={account.label} title={account.label} className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-800 hover:text-red-600">
                        {isAuthenticated && user?.profilePicture
                            ? <img src={user.profilePicture} alt="" className="h-8 w-8 rounded-full object-cover" />
                            : <CircleUser className="h-[26px] w-[26px] stroke-[1.6]" />}
                    </Link>
                    <Link to="/#book-demo" className="btn btn-red btn-sm whitespace-nowrap">Book a Demo</Link>
                </div>

                <button type="button" aria-expanded={phoneMenu} aria-label={phoneMenu ? "Close menu" : "Open menu"} onClick={() => setMenu({ key, panel: null, phone: !phoneMenu })}
                    className="-mr-2.5 flex h-12 w-12 cursor-pointer items-center justify-center text-slate-900 lg:hidden">
                    {phoneMenu ? <X size={28} /> : <Menu size={28} />}
                </button>
            </div>

            {/* ---------- LAPTOP: one full-width panel ---------- */}
            {panel && !phoneMenu && (
                <>
                    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 bottom-0 top-[73px] hidden bg-navy-900/35 lg:block" />
                    <div onPointerEnter={(e) => hover(e, panel.panel, 0)} className="absolute inset-x-0 top-full hidden max-h-[calc(100vh-73px)] overflow-y-auto border-t border-slate-200 bg-white lg:block">
                        <div key={panel.panel} className="menu-in band-x py-9">
                            {menus.panels[panel.panel]}
                            {panel.all && (
                                <p className="mt-8 flex gap-10 border-t border-slate-200 pt-5"><Link to={panel.to} className={LINK}>{panel.all}</Link>{panel.more && <Link to={panel.more.to} className={LINK}>{panel.more.label}</Link>}</p>
                            )}
                        </div>
                    </div>
                </>
            )}

            {/* ---------- PHONE ---------- */}
            {phoneMenu && (
                <div className="fixed inset-x-0 bottom-0 top-16 overflow-y-auto bg-white lg:hidden">
                    <div className="band-x flex min-h-full flex-col pb-7">
                        <ul>
                            {[{ label: "Home", to: "/" }, ...NAV].map((n) => {
                                const on = Boolean(n.panel) && open === n.panel;
                                const row = `flex min-h-[60px] items-center text-xl font-bold tracking-tight ${isHere(n) ? "text-red-600" : "text-slate-900"}`;
                                return (
                                    <li key={n.label} className="border-b border-slate-200">
                                        {n.panel ? (
                                            <button type="button" aria-expanded={on} onClick={() => press(on ? null : n.panel)} className={`${row} w-full cursor-pointer justify-between text-left`}>
                                                {n.label}<ChevronDown size={22} className={`text-slate-500 transition-transform duration-200 ${on ? "rotate-180" : ""}`} />
                                            </button>
                                        ) : <Link to={n.to} onClick={() => closeAll()} className={row}>{n.label}</Link>}
                                        {on && (
                                            <ul className="pb-4">
                                                {menus.phone[n.panel].map((l) => <li key={l.label}><Link to={l.to} state={l.state} onClick={() => closeAll()} className="flex min-h-11 items-center py-1.5 text-[17px] font-medium leading-snug text-slate-700">{l.label}</Link></li>)}
                                                {n.all && <li><Link to={n.to} onClick={() => closeAll()} className="flex min-h-11 items-center text-[17px] font-bold text-red-600">{n.all}</Link></li>}
                                                {n.more && <li><Link to={n.more.to} onClick={() => closeAll()} className="flex min-h-11 items-center text-[17px] font-bold text-red-600">{n.more.label}</Link></li>}
                                            </ul>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                        <div className="mt-auto pt-8">
                            <div className="grid grid-cols-2 gap-3">
                                <Link to="/#book-demo" onClick={() => closeAll()} className="btn btn-red">Book a Demo</Link>
                                <Link to={account.to} onClick={() => closeAll()} className="btn btn-line">{account.label}</Link>
                            </div>
                            <a href={PHONE.href} className="mt-5 block text-center text-lg font-bold text-slate-900">Call {PHONE.label}</a>
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
}

export default Header;
