import { CATALOG, formatPrice } from "../data/catalog";
import { ALBUMS, toAlbums } from "../data/gallery";
import { SHORT_COURSES } from "../data/navigation";
import { STORIES } from "../data/news";
import { POSITIONS, SERVICES } from "../data/services";
import { VOICES } from "../data/voices";
import { photo } from "../utils/photo";
import { useAdminContent } from "./useAdminContent";

/* Admin items in the shape the pages use. Every hook falls back to src/data. */

export function useProducts() {
    const rows = useAdminContent("products");
    return (rows ?? CATALOG).map((p) => {
        const buy = Boolean(p._id && p.price);
        return {
            slug: p.slug,
            title: p.title,
            short: p.shortTitle || p.title,
            features: p.features ?? [],
            tags: p.tags ?? [],
            course: Boolean(p.isCourse),
            home: rows ? Boolean(p.showOnHome) : true,
            photo: photo(rows ? p.images?.[0]?.url : `/images/products/${p.slug}.webp`),
            priceLabel: formatPrice(p.price),
            cta: buy ? "Buy Now" : "Enquire Now",
            ctaLink: buy ? `/checkout/${p._id}` : "/contact",
        };
    });
}

const PAGES = { "/courses": "See Courses", "/store": "See Products" };
export function useServices() {
    const rows = useAdminContent("services");
    return (rows ?? SERVICES).map((s) => {
        const id = s.key || s.id || s._id;
        const link = s.link?.startsWith("/") ? s.link : `/services#${id}`;
        const label = s.buttonText || "Learn More";
        const picture = photo(s.image);
        return {
            id, link, label, picture,
            title: s.title,
            description: s.description,
            summary: s.summary || s.description,
            includes: s.includes ?? [],
            menuText: s.menuText,
            image: picture.src,
            position: POSITIONS[picture.src],
            page: link.startsWith("/services") ? null : { to: link, label: PAGES[link] ?? label },
        };
    });
}

/* A short course opens the contact form with the course already filled in. */
const ask = (title) => ({ label: title, to: "/contact", state: { course: title } });
export function useCourses() {
    const rows = useAdminContent("courses");
    const groups = new Map();
    for (const c of rows ? rows.filter((r) => r.isShort) : SHORT_COURSES) {
        const name = c.category || "Workshops";
        if (!groups.has(name)) groups.set(name, []);
        groups.get(name).push(ask(c.title));
    }
    return { full: rows ? rows.filter((r) => !r.isShort) : [], groups: [...groups].map(([title, links]) => ({ title, links })) };
}

/* Old entries point at pages that never held the story. */
const NOT_A_STORY = ["/courses", "/workshops", "/", "#"];
export function useNews(limit) {
    const rows = useAdminContent("news");
    return (rows ?? STORIES).slice(0, limit).map((n) => ({
        id: n._id ?? n.id,
        tag: n.tag || "News",
        date: n.date,
        title: n.title,
        image: photo(n.image).src,
        link: n.link && !NOT_A_STORY.includes(n.link) ? n.link : null,
    }));
}

export function useGallery() {
    const rows = useAdminContent("gallery");
    return rows ? toAlbums(rows) : ALBUMS;
}

export function useVoices() {
    const rows = useAdminContent("testimonials");
    return (rows ?? VOICES).map((v) => ({
        id: v._id ?? v.key,
        type: v.type,
        shape: v.shape,
        who: [v.name, v.role].filter(Boolean).join(", "),
        text: v.quote,
        video: photo(v.videoSrc).original,
        image: photo(v.avatar).small,
    }));
}
