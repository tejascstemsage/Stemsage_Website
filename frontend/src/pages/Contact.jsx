import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Footer from "../components/common/Footer";
import SectionTitle from "../components/common/SectionTitle";
import { EMAIL, OFFICES, PHONE } from "../data/company";
import { submitContact } from "../services/contactService";

const SUBJECTS = ["General Enquiry", "Courses & Learning", "Workshops", "Projects", "Products", "Partnership / Collaboration", "Other"];
const EMPTY = { name: "", email: "", phone: "", subject: "", message: "" };
const ORDER = ["name", "email", "subject", "message"];

const FAQS = [
    { q: "How do I enrol in a course or workshop?", a: "Look through the Courses page, pick what suits you, and send us a message here. Our team will get back to you with the details." },
    { q: "Do you offer in-person or online sessions?", a: "Both. Some workshops and courses are held in person at our Pune location, and others are online." },
    { q: "Can schools or colleges partner with STEMSAGE?", a: "Yes. We work with schools and colleges to run STEM programmes. Choose “Partnership / Collaboration” in the form." },
    { q: "How long does it take to get a reply?", a: "We aim to answer every enquiry within 24 hours on working days, Monday to Saturday, 9 AM to 6 PM." },
];

function check(f) {
    const e = {};
    if (!f.name.trim()) e.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "Enter a valid email address.";
    if (!f.subject) e.subject = "Please choose a subject.";
    if (f.message.trim().length < 20) e.message = "Please write a little more, at least 20 characters.";
    return e;
}

function Field({ id, label, error, children }) {
    return (
        <div>
            <label htmlFor={id} className="block text-sm font-bold text-slate-900">{label}</label>
            {children}
            {error && <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-red-600">{error}</p>}
        </div>
    );
}

/* course or product: set when the visitor came from an "Enquire Now" button */
function ContactForm({ course, product }) {
    const form = useRef(null);
    const done = useRef(null);
    const [values, setValues] = useState(() => {
        if (course) return { ...EMPTY, subject: "Courses & Learning", message: `I would like to know more about this course: ${course}.` };
        if (product) return { ...EMPTY, subject: "Products", message: `I would like to know more about this product: ${product}.` };
        return EMPTY;
    });
    const about = useRef(course ?? product); // sent with the first message only
    const [errors, setErrors] = useState({});
    const [status, setStatus] = useState("idle"); // idle | sending | sent | failed
    useEffect(() => { if (status === "sent") done.current?.focus(); }, [status]);

    const field = (key) => ({
        id: key, name: key, value: values[key],
        onChange: (e) => { setValues((v) => ({ ...v, [key]: e.target.value })); if (errors[key]) setErrors((x) => ({ ...x, [key]: undefined })); },
        "aria-invalid": Boolean(errors[key]), "aria-describedby": errors[key] ? `${key}-error` : undefined,
        className: `mt-2 w-full rounded-lg border bg-white px-3.5 text-base text-slate-900 outline-none focus:border-navy-900 focus:ring-1 focus:ring-navy-900 ${key === "message" ? "block py-3 leading-relaxed" : "h-12"} ${errors[key] ? "border-red-600" : "border-slate-300"}`,
    });

    const submit = async (e) => {
        e.preventDefault();
        const found = check(values);
        setErrors(found);
        const first = ORDER.find((k) => found[k]);
        if (first) { form.current.elements[first].focus(); return; }
        setStatus("sending");
        try {
            const res = await submitContact({ name: values.name.trim(), email: values.email.trim(), phone: values.phone.trim(), subject: values.subject, message: values.message.trim(), about: about.current });
            setStatus(res?.success === false ? "failed" : "sent");
        } catch {
            setStatus("failed");
        }
    };

    if (status === "sent") {
        return (
            <div ref={done} tabIndex={-1} role="status" className="pop-in py-10 outline-none">
                <h2 className="text-3xl font-extrabold tracking-tight">Your message is sent.</h2>
                <p className="mt-4 text-lg leading-relaxed text-slate-600">Thank you, {values.name.trim()}. We will reply to <span className="break-all font-semibold text-slate-900">{values.email.trim()}</span>.</p>
                <button type="button" onClick={() => { setValues(EMPTY); about.current = undefined; setStatus("idle"); }} className="btn btn-line mt-8">Send Another Message</button>
            </div>
        );
    }
    return (
        <form ref={form} onSubmit={submit} noValidate>
            <h2 className="text-2xl font-extrabold tracking-tight">Send Us a Message</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <Field id="name" label="Your name" error={errors.name}><input type="text" autoComplete="name" maxLength={100} {...field("name")} /></Field>
                <Field id="email" label="Email address" error={errors.email}><input type="email" autoComplete="email" maxLength={150} {...field("email")} /></Field>
                <Field id="phone" label="Phone number (optional)"><input type="tel" autoComplete="tel" maxLength={16} {...field("phone")} /></Field>
                <Field id="subject" label="Subject" error={errors.subject}>
                    <select {...field("subject")}>
                        <option value="">Choose a subject</option>
                        {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
                    </select>
                </Field>
                <div className="sm:col-span-2">
                    <Field id="message" label="How can we help?" error={errors.message}><textarea rows={4} {...field("message")} /></Field>
                </div>
            </div>
            {status === "failed" && (
                <p role="alert" className="mt-6 text-sm font-medium leading-relaxed text-red-600">
                    We could not send your message. Please try again, or call us on <a href={PHONE.href} className="whitespace-nowrap underline">{PHONE.label}</a>.
                </p>
            )}
            <button type="submit" disabled={status === "sending"} className="btn btn-red mt-7 w-full">{status === "sending" ? "Sending..." : "Send Message"}</button>
            <p className="mt-4 text-[15px] leading-relaxed text-slate-600">We use your details only to answer you. See our <Link to="/privacy" target="_blank" className="font-bold text-slate-900 underline underline-offset-4 hover:text-red-600">Privacy Policy</Link>.</p>
        </form>
    );
}

function Contact() {
    const { course, product } = useLocation().state ?? {};
    return (
        <main className="overflow-x-hidden bg-white">
            <section className="band-y bg-mist">
                <div className="band-x grid gap-x-20 gap-y-12 lg:grid-cols-[1fr_1.05fr]">
                    <div>
                        <SectionTitle as="h1" align="left" before="Let's Start a" red="Conversation" text="Have a question, want to join a programme, or looking to work together? We'd love to hear from you." />
                        <p className="mt-9">
                            <a href={PHONE.href} className="block w-max text-3xl font-extrabold tracking-tight text-slate-900 hover:text-red-600 sm:text-4xl">{PHONE.label}</a>
                            <a href={EMAIL.href} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block tap border-b-2 border-red-600 pb-0.5 text-lg font-bold text-slate-900 hover:text-red-600">{EMAIL.label}</a>
                        </p>
                        <ul className="mt-10 divide-y divide-slate-300 border-y border-slate-300">
                            {OFFICES.map((o) => (
                                <li key={o.city} className="grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[110px_1fr]">
                                    <h2 className="text-lg font-bold">{o.city}</h2>
                                    <address className="text-base not-italic leading-relaxed text-slate-600">{o.address}</address>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="self-start rounded-2xl bg-white p-6 sm:p-10"><ContactForm key={course ?? product ?? "form"} course={course} product={product} /></div>
                </div>
            </section>

            <section className="band-y bg-white">
                <div className="band-x grid gap-x-20 gap-y-9 lg:grid-cols-[1fr_2.1fr]">
                    <SectionTitle align="left" before="Common" red="Questions" />
                    <dl className="grid gap-x-14 gap-y-9 sm:grid-cols-2">
                        {FAQS.map((f) => (
                            <div key={f.q} className="border-t-2 border-slate-900 pt-5">
                                <dt className="text-pretty text-lg font-bold leading-snug text-slate-900">{f.q}</dt>
                                <dd className="mt-2.5 text-base leading-relaxed text-slate-600">{f.a}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>
            <Footer />
        </main>
    );
}

export default Contact;
