import { Link, useLocation } from "react-router-dom";
import Footer from "../components/common/Footer";
import PageTop from "../components/common/PageTop";
import { EMAIL, OFFICES, PHONE } from "../data/company";
import { COMPANY, COMPLAINTS, POLICIES, UPDATED } from "../data/policies";

const H2 = "text-2xl font-extrabold tracking-tight text-slate-900 sm:text-[28px]";
const TEXT = "text-pretty text-lg leading-relaxed text-slate-700";
const LINK = "font-bold text-slate-900 underline underline-offset-4 hover:text-red-600";

/* The same end on every policy page: who to write to, and who we are. */
function Contact() {
    const rows = [["Company", COMPANY.name], ["Registered office", COMPANY.office], ...OFFICES.map((o) => [`${o.city} office`, o.address]), ["LLPIN", COMPANY.llpin], ["GSTIN", COMPANY.gstin], ["Website", "stemsage.cc"]];
    return (
        <>
            <section>
                <h2 className={H2}>Questions and complaints</h2>
                <p className={`mt-4 ${TEXT}`}>For anything on this page, call <a href={PHONE.href} className={`whitespace-nowrap ${LINK}`}>{PHONE.label}</a> or write to <a href={EMAIL.href} target="_blank" rel="noopener noreferrer" className={LINK}>{EMAIL.label}</a>.</p>
                <p className={`mt-4 ${TEXT}`}>If you have a complaint, write to {COMPLAINTS.name}, our {COMPLAINTS.role}, with the same phone number and email address. We reply within 48 hours and solve it within one month.</p>
            </section>
            <section>
                <h2 className={H2}>Company details</h2>
                <dl className="mt-5 border-b border-slate-300">
                    {rows.map(([k, v]) => <div key={k} className="grid gap-x-8 gap-y-0.5 border-t border-slate-300 py-3 text-base sm:grid-cols-[180px_1fr]"><dt className="text-slate-600">{k}</dt><dd className="break-words font-bold text-slate-900">{v}</dd></div>)}
                </dl>
            </section>
        </>
    );
}

function Policy() {
    const { pathname } = useLocation();
    const page = POLICIES.find((p) => p.path === pathname.replace(/\/+$/, "")) ?? POLICIES[0];
    return (
        <main className="bg-white">
            <PageTop before={page.before} red={page.red} text={page.text}><p className="mt-3 text-base text-slate-600">Last changed on {UPDATED}</p></PageTop>
            <div className="band-x grid gap-x-16 gap-y-10 py-10 lg:grid-cols-[250px_1fr] lg:py-16">
                <nav aria-label="Policies" className="lg:sticky lg:top-28 lg:self-start">
                    <ul className="flex flex-wrap gap-x-7 gap-y-4 lg:block lg:border-l-2 lg:border-slate-300">
                        {POLICIES.map((p) => (
                            <li key={p.path}>
                                <Link to={p.path} aria-current={p === page ? "page" : undefined} className={`tap block text-base font-bold lg:-ml-0.5 lg:border-l-4 lg:py-2.5 lg:pl-5 ${p === page ? "text-red-600 underline underline-offset-4 lg:border-red-600 lg:no-underline" : "text-slate-700 hover:text-red-600 lg:border-transparent"}`}>{p.label}</Link>
                            </li>
                        ))}
                    </ul>
                </nav>
                <article key={page.path} className="max-w-3xl space-y-10 lg:space-y-12">
                    {page.sections.map((s) => (
                        <section key={s.title}>
                            <h2 className={H2}>{s.title}</h2>
                            {s.blocks.map((b, i) => (b.list
                                ? <ul key={i} className={`mt-4 list-disc space-y-2.5 pl-6 marker:text-red-600 ${TEXT}`}>{b.list.map((x) => <li key={x} className="pl-1.5">{x}</li>)}</ul>
                                : <p key={i} className={`mt-4 ${TEXT}`}>{b}</p>))}
                        </section>
                    ))}
                    <Contact />
                </article>
            </div>
            <Footer />
        </main>
    );
}

export default Policy;
