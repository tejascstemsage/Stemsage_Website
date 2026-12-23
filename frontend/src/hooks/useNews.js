import { useEffect, useState } from "react";
import { SAMPLE_TITLES, STORIES } from "../data/news";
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

/* The stories in data/news.js show at once. Anything new added in the database
   goes in front of them when it arrives. */
export function useNews(limit) {
    const [added, setAdded] = useState([]);
    useEffect(() => {
        let live = true;
        getNews()
            .then((rows) => { if (live) setAdded(rows.filter((n) => n.title && !SAMPLE_TITLES.includes(n.title.trim())).map(toItem)); })
            .catch(() => {});
        return () => { live = false; };
    }, []);
    return [...added, ...STORIES].slice(0, limit);
}
