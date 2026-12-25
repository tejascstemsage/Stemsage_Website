import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Footer from "../components/common/Footer";
import PageTop from "../components/common/PageTop";
import { useAuth } from "../context/AuthContext";
import { BLOG_TOPICS, postDate } from "../data/blog";
import { createBlog, getMyBlogs } from "../services/blogService";

const EMPTY = { title: "", category: "", content: "" };
const ORDER = ["title", "category", "content"];
const MIN = 100;
const DRAFT = "stemsage_blog_draft";
const readDraft = () => { try { return { ...EMPTY, ...JSON.parse(localStorage.getItem(DRAFT)) }; } catch { return EMPTY; } };
const saveDraft = (v) => { try { if (v) localStorage.setItem(DRAFT, JSON.stringify(v)); else localStorage.removeItem(DRAFT); } catch { /* private window */ } };

function Field({ id, label, help, error, children }) {
    return (
        <div>
            <label htmlFor={id} className="text-[15px] font-bold text-slate-900">{label}</label>
            {children}
            {error ? <p id={`${id}-error`} className="mt-1.5 text-[15px] font-medium text-red-600">{error}</p> : help && <p id={`${id}-help`} className="mt-1.5 text-[15px] text-slate-600">{help}</p>}
        </div>
    );
}

function MyPosts({ posts }) {
    return (
        <section aria-labelledby="my-posts">
            <h2 id="my-posts" className="text-2xl font-extrabold tracking-tight text-slate-900">Your Posts</h2>
            {posts.length === 0 ? <p className="mt-4 text-base leading-relaxed text-slate-600">Posts you send in will show here, with their status.</p> : (
                <ul className="mt-5 border-t-2 border-navy-900">
                    {posts.map((p) => (
                        <li key={p._id} className="border-b border-slate-300 py-4">
                            <p className="text-base font-bold leading-snug text-slate-900">{p.published ? <Link to={`/blog/${p.slug}`} className="underline decoration-red-600 decoration-2 underline-offset-4 hover:text-red-600">{p.title}</Link> : p.title}</p>
                            <p className="mt-1 text-[15px] text-slate-600">{p.published ? `On the blog since ${postDate(p.publishedAt)}` : p.publishedAt ? "Taken off the blog" : "Waiting for review"}</p>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}

function Writer({ token }) {
    const form = useRef(null);
    const done = useRef(null);
    const [values, setValues] = useState(readDraft);
    const [errors, setErrors] = useState({});
    const [status, setStatus] = useState("idle"); // idle | sending | sent
    const [problem, setProblem] = useState("");
    const [mine, setMine] = useState([]);

    useEffect(() => {
        let live = true;
        getMyBlogs(token).then((r) => { if (live) setMine(r.data ?? []); }).catch(() => {});
        return () => { live = false; };
    }, [token, status]);
    useEffect(() => { if (status === "sent") done.current?.focus(); }, [status]);

    const field = (key) => ({
        id: key, name: key, value: values[key],
        onChange: (e) => { const next = { ...values, [key]: e.target.value }; setValues(next); saveDraft(next); if (errors[key]) setErrors((x) => ({ ...x, [key]: undefined })); },
        "aria-invalid": Boolean(errors[key]), "aria-describedby": errors[key] ? `${key}-error` : key === "content" ? "content-help" : undefined,
        className: `mt-2 w-full rounded-lg border-2 bg-white px-3.5 text-base text-slate-900 outline-none focus:border-navy-900 focus:ring-1 focus:ring-navy-900 ${key === "content" ? "block resize-y py-3 leading-relaxed" : "h-[52px]"} ${errors[key] ? "border-red-600" : "border-slate-300"}`,
    });
    const submit = async (e) => {
        e.preventDefault();
        const found = {};
        if (!values.title.trim()) found.title = "Please give your post a title.";
        if (!values.category) found.category = "Please choose a topic.";
        if (values.content.trim().length < MIN) found.content = values.content.trim() ? "Please write a little more, at least a few sentences." : "Please write your post.";
        setErrors(found); setProblem("");
        const first = ORDER.find((k) => found[k]);
        if (first) { form.current.elements[first].focus(); return; }
        setStatus("sending");
        try {
            // "published: false" also keeps the post hidden on an older server
            await createBlog(token, { title: values.title.trim(), category: values.category, content: values.content.trim(), published: false });
            saveDraft(null); setValues(EMPTY); setStatus("sent");
        } catch (err) {
            setProblem(err.status === 401 ? "expired" : err.status ? err.message : "Your post could not be sent. Please check your internet and try again. Your text is safe here.");
            setStatus("idle");
        }
    };

    return (
        <div className="band-x grid gap-x-20 gap-y-14 lg:grid-cols-[1fr_340px]">
            {status === "sent" ? (
                <div ref={done} tabIndex={-1} role="status" className="pop-in outline-none">
                    <h2 className="text-balance text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Thank you. We have your post.</h2>
                    <p className="mt-4 max-w-xl text-lg leading-relaxed text-slate-600">Our team will read it first. Once it is approved, it will show on the blog with your name.</p>
                    <div className="mt-8 flex flex-wrap gap-3 sm:gap-4">
                        <Link to="/blog" className="btn btn-red">Go to the Blog</Link>
                        <button type="button" onClick={() => setStatus("idle")} className="btn btn-line">Write Another Post</button>
                    </div>
                </div>
            ) : (
                <form ref={form} onSubmit={submit} noValidate className="space-y-6">
                    <div className="grid gap-6 sm:grid-cols-[1fr_220px]">
                        <Field id="title" label="Title" error={errors.title}><input type="text" maxLength={120} {...field("title")} /></Field>
                        <Field id="category" label="Topic" error={errors.category}>
                            <select {...field("category")}><option value="">Choose a topic</option>{BLOG_TOPICS.map((t) => <option key={t}>{t}</option>)}</select>
                        </Field>
                    </div>
                    <Field id="content" label="Your post" error={errors.content} help="Leave an empty line between paragraphs. Start a line with ## to make it a heading, or with - to make a list.">
                        <textarea rows={14} maxLength={20000} {...field("content")} />
                    </Field>
                    {problem && <p role="alert" className="text-base font-medium leading-relaxed text-red-600">{problem === "expired" ? <>You have been logged out. Your text is saved on this device. Please <Link to="/profile" className="underline">log in again</Link>.</> : problem}</p>}
                    <button type="submit" disabled={status === "sending"} className="btn btn-red w-full sm:w-auto">{status === "sending" ? "Sending..." : "Send for Review"}</button>
                </form>
            )}
            <MyPosts posts={mine} />
        </div>
    );
}

function WriteBlog() {
    const { isAuthenticated, token } = useAuth();
    return (
        <main className="overflow-x-hidden bg-white">
            <PageTop before="Write" red="a Post" text="Share a project you built, a lesson that worked or an idea you want to try. We read every post before it goes on the blog." />
            <section className="band-y min-h-[420px] bg-white">
                {isAuthenticated ? <Writer token={token} /> : (
                    <div className="band-x">
                        <h2 className="text-balance text-3xl font-extrabold tracking-tight text-slate-900">Log in first, so your name is on the post.</h2>
                        <div className="mt-7 flex flex-wrap gap-3 sm:gap-4">
                            <Link to="/login" state={{ from: "/blog/write" }} className="btn btn-red">Log In</Link>
                            <Link to="/signup" state={{ from: "/blog/write" }} className="btn btn-line">Create an Account</Link>
                        </div>
                    </div>
                )}
            </section>
            <Footer />
        </main>
    );
}

export default WriteBlog;
