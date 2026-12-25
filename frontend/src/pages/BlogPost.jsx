import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import PostRow from "../components/blog/PostRow";
import DemoBand from "../components/common/DemoBand";
import Footer from "../components/common/Footer";
import SectionTitle from "../components/common/SectionTitle";
import { authorOf, postDate, readTime, toBlocks } from "../data/blog";
import { getBlogBySlug, getBlogs } from "../services/blogService";

const BACK = "tap border-b-2 border-red-600 pb-1 text-base font-bold text-slate-900 hover:text-red-600";

function Block({ block }) {
    if (block.type === "h") return <h2 className="mt-12 text-balance text-2xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-[28px]">{block.text}</h2>;
    if (block.type === "ul") return <ul className="mt-6 list-disc space-y-2 pl-6 marker:text-red-600">{block.items.map((t, i) => <li key={i}>{t}</li>)}</ul>;
    return <p className="mt-6 text-pretty">{block.lines.map((l, i) => <span key={i}>{i > 0 && <br />}{l}</span>)}</p>;
}

function Post({ slug }) {
    const [post, setPost] = useState(null);
    const [problem, setProblem] = useState("");  // "missing" | "failed"
    const [more, setMore] = useState([]);

    useEffect(() => {
        let live = true;
        getBlogBySlug(slug)
            .then((r) => { if (live) { setPost(r.data.blog); document.title = `${r.data.blog.title} | STEMSAGE`; } })
            .catch((e) => { if (live) setProblem(e.status === 404 ? "missing" : "failed"); });
        getBlogs().then((r) => { if (live) setMore((r.data ?? []).filter((p) => p.slug !== slug).slice(0, 2)); }).catch(() => {});
        return () => { live = false; };
    }, [slug]);

    if (!post) {
        return (
            <main className="bg-white">
                <section className="band-x min-h-[60vh] py-16 lg:py-24">
                    {!problem ? <p role="status" className="text-lg text-slate-600">Loading...</p> : (
                        <>
                            <SectionTitle as="h1" align="left" before={problem === "missing" ? "This Post Is" : "Could Not Load"} red={problem === "missing" ? "Not Here" : "This Post"}
                                text={problem === "missing" ? "It may have been moved or taken down." : "Please check your internet and try again."} />
                            <Link to="/blog" className="btn btn-red mt-8">See All Posts</Link>
                        </>
                    )}
                </section>
                <Footer />
            </main>
        );
    }
    return (
        <main className="overflow-x-hidden bg-white">
            <article>
                <header className="bg-mist py-12 lg:py-16">
                    <div className="mx-auto max-w-[780px] px-5 sm:px-8">
                        <Link to="/blog" className={BACK}>All posts</Link>
                        <p className="mt-9 text-base font-bold text-red-600">{post.category || "General"}</p>
                        <h1 className="mt-2 text-balance text-[32px] font-extrabold leading-[1.15] tracking-tight text-slate-900 sm:text-[44px]">{post.title}</h1>
                        <p className="mt-5 text-base text-slate-600 sm:text-lg"><span className="font-bold text-slate-900">{authorOf(post)}</span>, {postDate(post.publishedAt)}, {readTime(post.content)}</p>
                    </div>
                </header>
                <div className="mx-auto max-w-[780px] px-5 pb-16 pt-4 text-lg leading-[1.75] text-slate-700 sm:px-8 sm:pb-20">
                    {post.coverImage && <img src={post.coverImage} alt="" className="mt-8 max-h-[520px] w-full rounded-2xl object-cover" />}
                    {toBlocks(post.content).map((b, i) => <Block key={i} block={b} />)}
                </div>
            </article>
            {more.length > 0 && (
                <section className="bg-white pb-6">
                    <div className="band-x">
                        <SectionTitle align="left" before="More From" red="the Blog" />
                        <div className="band-gap">{more.map((p) => <PostRow key={p._id} post={p} as="h3" />)}</div>
                    </div>
                </section>
            )}
            <div className="bg-mist *:bg-transparent"><DemoBand title="Want your students to build too?" /></div>
            <Footer />
        </main>
    );
}

export default function BlogPost() {
    const { slug } = useParams();
    return <Post key={slug} slug={slug} />;
}
