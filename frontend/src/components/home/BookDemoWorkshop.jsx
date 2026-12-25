import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import SectionTitle from "../common/SectionTitle";
import { useServices } from "../../hooks/useContent";
import { submitContact } from "../../services/contactService";

/* Book a demo without leaving the page. Requests go through the same contact
   endpoint as the Contact page, so they reach the same inbox and admin list. */
const FIELDS = [
    { key: "name", label: "Your name", type: "text", auto: "name", max: 100 },
    { key: "school", label: "School or institute", type: "text", auto: "organization", max: 150 },
    { key: "phone", label: "Phone number", type: "tel", auto: "tel", max: 16 },
    { key: "email", label: "Email address", type: "email", auto: "email", max: 150 },
];
const EMPTY = { name: "", school: "", phone: "", email: "" };
const digits = (v) => v.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");

function check(f) {
    const e = {};
    if (!f.name.trim()) e.name = "Please enter your name.";
    if (!f.school.trim()) e.school = "Please enter your school or institute.";
    if (!/^[6-9]\d{9}$/.test(digits(f.phone))) e.phone = "Enter a 10-digit mobile number.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "Enter a valid email address.";
    return e;
}

function BookDemoWorkshop() {
    const { hash, key, state } = useLocation();
    const section = useRef(null);
    const form = useRef(null);
    const done = useRef(null);
    const services = useServices();
    const [topics, setTopics] = useState([]);
    const [values, setValues] = useState(EMPTY);
    const [errors, setErrors] = useState({});
    const [status, setStatus] = useState("idle"); // idle | sending | sent | failed

    // "Book a Demo" buttons anywhere on the site link to /#book-demo
    useEffect(() => {
        if (hash !== "#book-demo") return undefined;
        const t = setTimeout(() => {
            // a link can say which service it is about, e.g. state={{ topic: "Smart Lab Setup" }}
            if (state?.topic) setTopics((list) => (list.includes(state.topic) ? list : [...list, state.topic]));
            section.current?.scrollIntoView({ behavior: "smooth" });
        }, 80);
        return () => clearTimeout(t);
    }, [hash, key, state]);
    useEffect(() => { if (status === "sent") done.current?.focus(); }, [status]);

    const toggle = (t) => setTopics((list) => (list.includes(t) ? list.filter((x) => x !== t) : [...list, t]));
    const change = (k) => (e) => {
        setValues((v) => ({ ...v, [k]: e.target.value }));
        if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
    };
    const submit = async (e) => {
        e.preventDefault();
        const found = check(values);
        setErrors(found);
        const first = FIELDS.find((f) => found[f.key]);
        if (first) { form.current.elements[first.key].focus(); return; }
        setStatus("sending");
        const wants = topics.length ? topics.join(", ") : "Not decided yet";
        try {
            await submitContact({
                name: values.name.trim(),
                email: values.email.trim(),
                phone: digits(values.phone),
                subject: `Demo request: ${values.school.trim()}`,
                message: `Demo request from the website home page.\n\nSchool or institute: ${values.school.trim()}\nWants to see: ${wants}`,
                kind: "demo",
                school: values.school.trim(),
                interests: topics,
            });
            setStatus("sent");
        } catch {
            setStatus("failed");
        }
    };

    return (
        <section id="book-demo" ref={section} className="scroll-mt-[71px] overflow-hidden bg-navy-900">
            <div className="band-x grid gap-x-16 lg:grid-cols-2">
                <div className="flex flex-col pt-14 sm:pt-18 lg:pt-20">
                    <SectionTitle onDark align="left" before="Book a" red="Demo" after="Now"
                        text="Pick what you want to see. Our team will walk you through it and answer your questions." />
                    <div className="relative band-gap aspect-[16/10] lg:aspect-auto lg:min-h-[380px] lg:flex-1">
                        <img src="/images/hero/educators/engaged.webp" alt="School leaders and teachers watching a STEMSAGE session" loading="lazy" style={{ maxWidth: "none" }}
                            className="absolute inset-y-0 -left-5 h-full w-[calc(100%+2.5rem)] object-cover object-[60%_50%] sm:-left-8 sm:w-[calc(100%+4rem)] lg:-left-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:w-[calc(100%+max(2rem,(100vw-80rem)/2+2rem))] lg:rounded-tr-[2rem]" />
                    </div>
                </div>

                <div className="-mx-5 bg-white p-5 py-10 sm:-mx-8 sm:p-10 lg:mx-0 lg:my-20 lg:flex lg:min-h-[560px] lg:flex-col lg:justify-center lg:rounded-2xl">
                    {status === "sent" ? (
                        <div ref={done} tabIndex={-1} className="pop-in py-10 outline-none" role="status">
                            <h3 className="text-3xl font-extrabold tracking-tight text-slate-900">Your demo request is in.</h3>
                            <p className="mt-4 text-lg leading-relaxed text-slate-600">Thank you, {values.name.trim()}. We will contact you on {digits(values.phone)} to fix a time.</p>
                            <button type="button" onClick={() => { setValues(EMPTY); setTopics([]); setStatus("idle"); }} className="mt-8 tap border-b-2 border-red-600 pb-1 font-bold text-slate-900 hover:text-red-600">Book another demo</button>
                        </div>
                    ) : (
                        <form ref={form} onSubmit={submit} noValidate>
                            <fieldset>
                                <legend className="text-lg font-extrabold tracking-tight text-slate-900">What would you like to see?</legend>
                                <div className="mt-4 flex flex-wrap gap-2.5">
                                    {services.map((s) => {
                                        const on = topics.includes(s.title);
                                        return (
                                            <button key={s.title} type="button" aria-pressed={on} onClick={() => toggle(s.title)}
                                                className={`rounded-lg border px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${on ? "border-navy-900 bg-navy-900 text-white" : "border-slate-300 text-slate-800 hover:border-slate-900"}`}>
                                                {s.title}
                                            </button>
                                        );
                                    })}
                                </div>
                            </fieldset>

                            <div className="mt-8 grid gap-x-5 gap-y-5 sm:grid-cols-2">
                                {FIELDS.map((f) => (
                                    <div key={f.key}>
                                        <label htmlFor={`demo-${f.key}`} className="block text-sm font-bold text-slate-900">{f.label}</label>
                                        <input id={`demo-${f.key}`} name={f.key} type={f.type} autoComplete={f.auto} maxLength={f.max} value={values[f.key]} onChange={change(f.key)}
                                            aria-invalid={Boolean(errors[f.key])} aria-describedby={errors[f.key] ? `demo-${f.key}-error` : undefined}
                                            className={`mt-2 h-12 w-full rounded-lg border bg-white px-3.5 text-base text-slate-900 outline-none focus:border-navy-900 focus:ring-1 focus:ring-navy-900 ${errors[f.key] ? "border-red-600" : "border-slate-300"}`} />
                                        {errors[f.key] && <p id={`demo-${f.key}-error`} className="mt-1.5 text-sm font-medium text-red-600">{errors[f.key]}</p>}
                                    </div>
                                ))}
                            </div>

                            {status === "failed" && (
                                <p role="alert" className="mt-6 text-sm font-medium leading-relaxed text-red-600">
                                    We could not send your request. Please try again, or call us on <a href="tel:+919922552891" className="whitespace-nowrap underline">+91 99225 52891</a>.
                                </p>
                            )}
                            <button type="submit" disabled={status === "sending"} className="btn btn-red mt-8 w-full">
                                {status === "sending" ? "Sending..." : "Book a Demo"}
                            </button>
                            <p className="mt-4 text-[15px] leading-relaxed text-slate-600">We use your details only to answer you. See our <Link to="/privacy" target="_blank" className="font-bold text-slate-900 underline underline-offset-4 hover:text-red-600">Privacy Policy</Link>.</p>
                        </form>
                    )}
                </div>
            </div>
        </section>
    );
}

export default BookDemoWorkshop;
