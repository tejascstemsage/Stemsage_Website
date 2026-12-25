import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import AuthField from "../components/auth/AuthField";
import { LINK } from "../components/auth/authText";
import Footer from "../components/common/Footer";
import MyOrders from "../components/orders/MyOrders";
import { useAuth } from "../context/AuthContext";
import { getMyBlogs } from "../services/blogService";
import { forgotPassword } from "../services/authService";
import { getProfile, updateProfile, uploadProfilePicture } from "../services/userService";

const CARD = "rounded-2xl border-2 border-slate-300 bg-white p-5 sm:p-8";
const H2 = "text-2xl font-extrabold tracking-tight";
const GENDERS = { prefer_not_to_say: "Prefer not to say", female: "Female", male: "Male", other: "Other" };
const OFFLINE = "We could not reach the server. Please check your internet connection and try again.";
const say = (err) => (err.status ? err.message : OFFLINE);

/* The photo, or the first letter of the name when there is none or it does not load. */
function Photo({ user, busy }) {
    const [broken, setBroken] = useState("");
    const src = user.profilePicture;
    return (
        <span className={`flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full bg-navy-900 text-4xl font-extrabold text-white sm:h-28 sm:w-28 ${busy ? "opacity-50" : ""}`}>
            {src && src !== broken ? <img src={src} alt="" referrerPolicy="no-referrer" onError={() => setBroken(src)} className="h-full w-full object-cover" /> : <span aria-hidden="true">{(user.name || "?").trim().charAt(0).toUpperCase()}</span>}
        </span>
    );
}

function PhotoButtons({ user, token, busy, setBusy, onSaved }) {
    const [problem, setProblem] = useState("");
    const run = async (work) => {
        setBusy(true);
        setProblem("");
        try { onSaved((await work()).data.user); } catch (err) { setProblem(say(err)); }
        setBusy(false);
    };
    const choose = (e) => {
        const file = e.target.files[0];
        e.target.value = "";
        if (!file) return;
        if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { setProblem("Please choose a JPG, PNG or WebP photo."); return; }
        if (file.size > 5 * 1024 * 1024) { setProblem("This photo is over 5 MB. Please choose a smaller one."); return; }
        run(() => uploadProfilePicture(token, file));
    };
    return (
        <>
            <div className="mt-4 flex flex-wrap gap-x-7 gap-y-3 text-base">
                <label className={`tap cursor-pointer focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-navy-900 ${LINK}`}>
                    {busy ? "Please wait..." : user.profilePicture ? "Change photo" : "Add a photo"}
                    <input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={choose} className="sr-only" />
                </label>
                {user.profilePicture && !busy && <button type="button" onClick={() => run(() => updateProfile(token, { profilePicture: "" }))} className={`tap cursor-pointer ${LINK}`}>Remove photo</button>}
            </div>
            {problem && <p role="alert" className="mt-3 text-base font-medium text-red-600">{problem}</p>}
        </>
    );
}

function Details({ user, token, onSaved }) {
    const [values, setValues] = useState(null); // null: only reading
    const [errors, setErrors] = useState({});
    const [status, setStatus] = useState({}); // { busy } | { problem } | { saved }
    const edit = useRef(null);
    const start = () => { setValues({ name: user.name ?? "", phone: user.phone ?? "", gender: user.gender ?? "prefer_not_to_say" }); setErrors({}); setStatus({}); };
    const field = (key) => ({ id: key, value: values[key], error: errors[key], onChange: (e) => { setValues((v) => ({ ...v, [key]: e.target.value })); setErrors((x) => ({ ...x, [key]: undefined })); } });
    const submit = async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const found = {};
        if (values.name.trim().length < 2) found.name = "Please enter your name.";
        const digits = values.phone.replace(/\D/g, "").length;
        if (values.phone.trim() && (!/^[+\d][\d\s()-]*$/.test(values.phone.trim()) || digits < 10 || digits > 15)) found.phone = "Enter a phone number with at least 10 digits, or leave it empty.";
        setErrors(found);
        if (found.name || found.phone) { form.elements[found.name ? "name" : "phone"].focus(); return; }
        setStatus({ busy: true });
        try {
            const res = await updateProfile(token, { name: values.name.trim(), phone: values.phone.trim(), gender: values.gender });
            onSaved(res.data.user);
            setValues(null);
            setStatus({ saved: true });
        } catch (err) {
            setStatus({ problem: say(err) });
        }
    };

    if (values) {
        return (
            <form onSubmit={submit} noValidate className={CARD}>
                <h2 className={H2}>Your Details</h2>
                <div className="mt-6 grid gap-5 md:grid-cols-2 md:gap-x-8">
                    <AuthField label="Your name" autoComplete="name" maxLength={100} autoFocus {...field("name")} />
                    <AuthField label="Phone number (optional)" type="tel" autoComplete="tel" maxLength={20} help="We fill it in for you at checkout." {...field("phone")} />
                    <div>
                        <label htmlFor="gender" className="text-[15px] font-bold text-slate-900">Gender (optional)</label>
                        <select id="gender" value={values.gender} onChange={(e) => setValues((v) => ({ ...v, gender: e.target.value }))} className="mt-2 h-[52px] w-full rounded-lg border-2 border-slate-300 bg-white px-3 text-base text-slate-900 outline-none focus:border-navy-900 focus:ring-1 focus:ring-navy-900">
                            {Object.entries(GENDERS).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
                        </select>
                    </div>
                </div>
                {status.problem && <p role="alert" className="mt-5 text-base font-medium text-red-600">{status.problem}</p>}
                <div className="mt-7 flex flex-wrap gap-3 sm:gap-4">
                    <button type="submit" disabled={status.busy} className="btn btn-red">{status.busy ? "Saving..." : "Save"}</button>
                    <button type="button" disabled={status.busy} onClick={() => { setValues(null); setStatus({}); }} className="btn btn-line">Cancel</button>
                </div>
            </form>
        );
    }
    const google = user.authProvider === "google";
    const rows = [["Name", user.name], ["Email", user.email], ["Phone", user.phone || "Not added yet"], ["Gender", GENDERS[user.gender] ?? GENDERS.prefer_not_to_say], ["You log in with", google ? "Google" : "Email and password"]];
    return (
        <section className={CARD}>
            <div className="flex items-start justify-between gap-6">
                <h2 className={H2}>Your Details</h2>
                <button ref={edit} type="button" onClick={start} className="btn btn-line btn-sm">Edit</button>
            </div>
            <p role="status" className={status.saved ? "pop-in mt-3 text-base font-bold text-green-700" : "sr-only"}>{status.saved ? "Your details are saved." : ""}</p>
            <dl className="mt-5 grid gap-x-12 md:grid-cols-2">
                {rows.map(([k, v]) => <div key={k} className="border-t border-slate-200 py-3.5"><dt className="text-sm text-slate-600">{k}</dt><dd className="mt-0.5 break-words text-lg font-bold leading-snug text-slate-900">{v}</dd></div>)}
            </dl>
        </section>
    );
}

function Posts({ token }) {
    const [posts, setPosts] = useState(null);
    const [failed, setFailed] = useState(false);
    useEffect(() => {
        let live = true;
        getMyBlogs(token).then((r) => { if (live) setPosts(r.data); }).catch(() => { if (live) setFailed(true); });
        return () => { live = false; };
    }, [token]);
    return (
        <section className={CARD}>
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
                <h2 className={H2}>Your Blog Posts</h2>
                <Link to="/blog/write" className="btn btn-red btn-sm">Write a Post</Link>
            </div>
            {failed ? <p role="alert" className="mt-5 text-lg text-slate-600">Your posts could not be loaded. Please try again later.</p>
                : !posts ? <p role="status" className="mt-5 text-lg text-slate-600">Loading your posts...</p>
                    : !posts.length ? <p className="mt-4 max-w-xl text-lg leading-relaxed text-slate-600">No posts yet. Built something, or taught a class you are proud of? Write about it for the STEMSAGE blog.</p>
                        : (
                            <ul className="mt-6">
                                {posts.map((b) => (
                                    <li key={b._id} className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 border-t border-slate-200 py-4">
                                        <p className="min-w-0 break-words text-lg font-bold leading-snug text-slate-900">{b.published ? <Link to={`/blog/${b.slug}`} className="underline-offset-4 hover:underline">{b.title}</Link> : b.title}</p>
                                        <p className="text-base text-slate-600">{b.published ? "On the blog" : "Not on the blog yet"}</p>
                                    </li>
                                ))}
                            </ul>
                        )}
        </section>
    );
}

function Password({ email }) {
    const [status, setStatus] = useState("idle"); // idle | busy | sent
    const [problem, setProblem] = useState("");
    const send = async () => {
        setStatus("busy");
        setProblem("");
        try { await forgotPassword(email); setStatus("sent"); } catch (err) { setProblem(err.message); setStatus("idle"); }
    };
    return (
        <section className={CARD}>
            <h2 className={H2}>Change Password</h2>
            {status === "sent" ? (
                <p role="status" className="pop-in mt-4 max-w-xl text-lg leading-relaxed text-slate-600">We sent a link to <span className="break-all font-bold text-slate-900">{email}</span>. It works for 1 hour. Nothing there? Look in your spam folder.</p>
            ) : (
                <>
                    <p className="mt-4 max-w-xl text-lg leading-relaxed text-slate-600">We will email a link to <span className="break-all font-bold text-slate-900">{email}</span>. Open it and choose a new password. Then log in again on all your devices.</p>
                    {problem && <p role="alert" className="mt-4 text-base font-medium text-red-600">{problem}</p>}
                    <button type="button" disabled={status === "busy"} onClick={send} className="btn btn-red mt-6">{status === "busy" ? "Sending..." : "Email Me the Link"}</button>
                </>
            )}
        </section>
    );
}

/* The open tab is in the address (/profile?tab=orders), so it can be linked to and
   stays after a refresh. */
function Tabs({ tabs, active, onOpen }) {
    const bar = useRef(null);
    const move = (e) => {
        const at = tabs.findIndex((t) => t.id === active);
        const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (to === undefined) return;
        e.preventDefault();
        const next = tabs[(to + tabs.length) % tabs.length].id;
        onOpen(next);
        bar.current.querySelector(`#tab-${next}`).focus();
    };
    return (
        <div ref={bar} role="tablist" aria-label="Your account" onKeyDown={move} className="flex gap-6 overflow-x-auto [scrollbar-width:none] sm:gap-10">
            {tabs.map((t) => (
                <button key={t.id} id={`tab-${t.id}`} type="button" role="tab" aria-selected={active === t.id} aria-controls={`panel-${t.id}`} tabIndex={active === t.id ? 0 : -1} onClick={() => onOpen(t.id)}
                    className={`shrink-0 cursor-pointer whitespace-nowrap border-b-4 pb-3.5 pt-2 text-base font-bold outline-offset-[-4px] transition-colors sm:text-lg ${active === t.id ? "border-red-600 text-slate-900" : "border-transparent text-slate-600 hover:text-slate-900"}`}>{t.label}</button>
            ))}
        </div>
    );
}

function Profile() {
    const { user, token, isAuthenticated, updateUser, logout } = useAuth();
    const navigate = useNavigate();
    const [photoBusy, setPhotoBusy] = useState(false);
    const [params, setParams] = useSearchParams();
    const [opened, setOpened] = useState([]); // tabs load when first opened, and then keep what is in them

    // an old login ends here too: the account check in AuthContext clears it
    useEffect(() => {
        if (!isAuthenticated) navigate("/login", { replace: true, state: { from: "/profile" } });
    }, [isAuthenticated, navigate]);
    useEffect(() => {
        if (token) getProfile(token).then((r) => updateUser(r.data.user)).catch(() => { /* the saved copy stays on the page */ });
    }, [token, updateUser]);
    if (!isAuthenticated) return null;

    const tabs = [
        { id: "details", label: "Details", show: () => <Details user={user} token={token} onSaved={updateUser} /> },
        { id: "orders", label: "Orders", show: () => <MyOrders token={token} email={user.email} find={<Link to="/orders" className={LINK}>Find that order</Link>} /> },
        { id: "posts", label: "Blog Posts", show: () => <Posts token={token} /> },
        ...(user.authProvider === "google" ? [] : [{ id: "password", label: "Password", show: () => <Password email={user.email} /> }]),
    ];
    const active = tabs.find((t) => t.id === params.get("tab"))?.id ?? "details";
    const open = (id) => { setOpened((o) => [...new Set([...o, active, id])]); setParams(id === "details" ? {} : { tab: id }, { replace: true, state: { stay: true } }); };

    return (
        <main className="bg-white">
            <section className="border-b-2 border-slate-300 bg-mist pt-10 lg:pt-14">
                <div className="band-x">
                    <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-8">
                        <Photo user={user} busy={photoBusy} />
                        <div className="min-w-0 flex-1">
                            <h1 className="break-words text-[32px] font-extrabold leading-[1.15] tracking-tight text-slate-900 sm:text-[42px]">{user.name}</h1>
                            <p className="mt-1.5 break-all text-base text-slate-600 sm:text-lg">{user.email}</p>
                            <PhotoButtons user={user} token={token} busy={photoBusy} setBusy={setPhotoBusy} onSaved={updateUser} />
                        </div>
                        <button type="button" onClick={() => { logout(); navigate("/"); }} className="btn btn-line btn-sm self-start sm:self-center">Log Out</button>
                    </div>
                    <div className="mt-8 lg:mt-10"><Tabs tabs={tabs} active={active} onOpen={open} /></div>
                </div>
            </section>
            <section className="bg-white py-8 sm:py-12 lg:pb-20">
                <div className="band-x min-h-[340px]">
                    {tabs.map((t) => (
                        <div key={t.id} id={`panel-${t.id}`} role="tabpanel" aria-labelledby={`tab-${t.id}`} hidden={active !== t.id}>
                            {(active === t.id || opened.includes(t.id)) && t.show()}
                        </div>
                    ))}
                </div>
            </section>
            <Footer />
        </main>
    );
}

export default Profile;
