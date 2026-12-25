import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PostRow from "../components/blog/PostRow";
import DemoBand from "../components/common/DemoBand";
import Footer from "../components/common/Footer";
import PageTop from "../components/common/PageTop";
import { getBlogs } from "../services/blogService";

function Blog() {
    const [posts, setPosts] = useState(null); // null while loading
    const [failed, setFailed] = useState(false);
    const [topic, setTopic] = useState("All");

    useEffect(() => {
        let live = true;
        getBlogs().then((r) => { if (live) setPosts(r.data ?? []); }).catch(() => { if (live) setFailed(true); });
        return () => { live = false; };
    }, []);

    const topics = [...new Set((posts ?? []).map((p) => p.category || "General"))].sort();
    const shown = (posts ?? []).filter((p) => topic === "All" || (p.category || "General") === topic);

    return (
        <main className="overflow-x-hidden bg-white">
            <PageTop before="The STEMSAGE" red="Blog" text="Projects, lessons and ideas from our trainers, teachers and students. Built something, or taught something new? Write about it.">
                <Link to="/blog/write" className="btn btn-red mt-6">Write a Post</Link>
            </PageTop>

            <section className="band-y bg-white">
                <div className="band-x min-h-[320px]">
                    {topics.length > 1 && (
                        <div role="group" aria-label="Choose a topic" className="mb-10 flex gap-7 overflow-x-auto [scrollbar-width:none]">
                            {["All", ...topics].map((t) => (
                                <button key={t} type="button" aria-pressed={t === topic} onClick={() => setTopic(t)}
                                    className={`min-h-11 cursor-pointer whitespace-nowrap border-b-[3px] text-base font-bold ${t === topic ? "border-red-600 text-slate-900" : "border-transparent text-slate-600 hover:text-red-600"}`}>{t}</button>
                            ))}
                        </div>
                    )}
                    {!posts && !failed && <p role="status" className="text-lg text-slate-600">Loading posts...</p>}
                    {failed && <p role="alert" className="text-lg text-slate-600">The posts could not be loaded. <button type="button" onClick={() => window.location.reload()} className="cursor-pointer font-bold text-slate-900 underline decoration-red-600 decoration-2 underline-offset-4">Try again</button></p>}
                    {posts?.length === 0 && <p className="text-lg text-slate-600">There are no posts yet. Yours can be the first.</p>}
                    {shown.map((p) => <PostRow key={p._id} post={p} />)}
                </div>
            </section>

            <div className="bg-mist *:bg-transparent"><DemoBand title="Want your students to build too?" /></div>
            <Footer />
        </main>
    );
}

export default Blog;
