import { Link } from "react-router-dom";
import { authorOf, firstLines, postDate } from "../../data/blog";

/* One post in the list: who and when on the left, the post on the right. The whole row opens it. */
function PostRow({ post, as: Heading = "h2" }) {
    return (
        <article className="group relative grid gap-x-12 gap-y-4 border-t-2 border-navy-900 py-8 sm:py-10 lg:grid-cols-[220px_1fr]">
            <div className="text-base text-slate-600">
                <p className="font-bold text-red-600">{post.category || "General"}</p>
                <p className="mt-1.5">{authorOf(post)}</p>
                <p>{postDate(post.publishedAt)}</p>
            </div>
            <div className={post.coverImage ? "grid gap-6 md:grid-cols-[1fr_260px] md:gap-10" : "max-w-3xl"}>
                <div>
                    <Heading className="text-balance text-2xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-[30px]">
                        <Link to={`/blog/${post.slug}`} className="after:absolute after:inset-0 group-hover:text-red-600">{post.title}</Link>
                    </Heading>
                    <p className="mt-3 text-pretty text-base leading-relaxed text-slate-600 sm:text-lg">{firstLines(post)}</p>
                    <p className="mt-5 inline-block border-b-2 border-red-600 pb-1 text-base font-bold text-slate-900" aria-hidden="true">Read post</p>
                </div>
                {post.coverImage && <img src={post.coverImage} alt="" loading="lazy" className="order-first aspect-[3/2] w-full rounded-2xl object-cover md:order-none" />}
            </div>
        </article>
    );
}

export default PostRow;
