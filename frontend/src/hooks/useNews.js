import { useEffect, useState } from "react";
import { FALLBACK_NEWS } from "../data/news";
import { getNews } from "../services/newsService";

/* Old entries point at /courses or at /workshops, which never held the story.
   Only links that open a real article count. */
const PLACEHOLDER_LINKS = ["/courses", "/workshops", "/", "#"];

const toItem = (n, i) => ({
    id: String(n._id ?? n.id ?? i),
    tag: n.tag || "News",
    date: n.date || (n.createdAt ? new Date(n.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : ""),
    title: n.title,
    image: n.image,
    link: n.link && !PLACEHOLDER_LINKS.includes(n.link) ? n.link : null,
});

export function useNews(limit) {
    const [state, setState] = useState({ items: [], loading: true });
    useEffect(() => {
        let live = true;
        getNews(limit)
            .catch(() => FALLBACK_NEWS)
            .then((rows) => { if (live) setState({ items: rows.slice(0, limit).map(toItem), loading: false }); });
        return () => { live = false; };
    }, [limit]);
    return state;
}
