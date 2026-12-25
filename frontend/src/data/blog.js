/* Shared by the blog list, the post page and the writing page. */
export const BLOG_TOPICS = ["Robotics", "Electronics", "Programming", "IoT", "3D Design", "Teaching"];

export const postDate = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "");
export const authorOf = (post) => post.author?.name || "STEMSAGE";
export const readTime = (text) => `${Math.max(1, Math.round((text ?? "").split(/\s+/).length / 200))} min read`;

/* First sentences of a post, without its headings and lists, cut between words. */
export function firstLines(post, max = 220) {
    const flat = toBlocks(post.content).filter((b) => b.type === "p").map((b) => b.lines.join(" ")).join(" ").replace(/\s+/g, " ").trim() || post.excerpt || "";
    return flat.length <= max ? flat : `${flat.slice(0, max).replace(/[\s,;:]+\S*$/, "")}...`;
}

/* Plain text to blocks: an empty line starts a new paragraph, "## " is a heading, lines with "- " are a list. */
export function toBlocks(text) {
    const blocks = [];
    for (const part of (text ?? "").replace(/\r/g, "").split(/\n\s*\n/)) {
        let lines = [];
        const flush = () => { if (lines.length) blocks.push({ type: "p", lines }); lines = []; };
        for (const line of part.split("\n").map((l) => l.trim()).filter(Boolean)) {
            const last = blocks.at(-1);
            if (line.startsWith("## ")) { flush(); blocks.push({ type: "h", text: line.slice(3) }); }
            else if (/^[-•] /.test(line)) {
                flush();
                if (blocks.at(-1)?.type === "ul" && blocks.at(-1).part === part) last.items.push(line.slice(2));
                else blocks.push({ type: "ul", part, items: [line.slice(2)] });
            } else lines.push(line);
        }
        flush();
    }
    return blocks;
}
