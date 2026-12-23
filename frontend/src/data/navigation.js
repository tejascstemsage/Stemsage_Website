import { CATALOG } from "./catalog";

/* Everything the header menu shows. */
export const SERVICE_LINKS = [
    { label: "Curriculums and Workshops", text: "Hands-on programs for the whole school year", to: "/services#curriculums" },
    { label: "Smart Lab Setup", text: "STEM, innovation and engineering labs", to: "/services#lab" },
    { label: "Smart Educational Kits", text: "Kits for STEM, electronics and robotics", to: "/services#kits" },
    { label: "Industrial Training Programs", text: "IoT, robotics, VLSI, drones and automation", to: "/services#industrial" },
    { label: "Teacher Capacity Building", text: "Training that helps teachers teach STEM", to: "/services#teachers" },
    { label: "Digital Learning Ecosystem", text: "Self-learning videos, resources and platforms", to: "/services#digital" },
];

export const PRODUCT_LINKS = CATALOG.map((p) => ({ label: p.short ?? p.title, slug: p.slug, to: `/store#${p.slug}` }));

/* A course without its own page opens the contact form with the course already filled in. */
const ask = (label) => ({ label, to: "/contact", state: { course: label } });
export const COURSE_GROUPS = [
    { title: "Main Programs", links: CATALOG.filter((p) => p.course).map((p) => ({ label: p.title, to: `/courses#${p.slug}` })) },
    { title: "Electronics", links: ["Basic Electronics", "Fundamentals of Electronics", "Digital Electronics"].map(ask) },
    { title: "Internet of Things", links: ["Play with Sensors", "IoT Master Class", "Industrial IoT Training"].map(ask) },
    { title: "Robotics", links: ["DIY Robotics", "Advanced Robotics Master Class", "Simulation Robotics Class"].map(ask) },
    { title: "3D Design", links: ["3D Designing Master Class", "3D Animation Course"].map(ask) },
];

export const NEWS_LINKS = [
    { label: "News & Highlights", text: "What we have been doing lately", to: "/news" },
    { label: "Gallery", text: "Photos from our sessions", to: "/gallery" },
    { label: "Blog", text: "Ideas and stories from the community", to: "/forum" },
];

export const NAV = [
    { label: "Services", to: "/services", panel: "services", all: "See all services" },
    { label: "Products", to: "/store", panel: "products", all: "See all products" },
    { label: "Courses", to: "/courses", panel: "courses", all: "See all courses" },
    { label: "About", to: "/about" },
    { label: "News", to: "/news", panel: "news", also: ["/gallery", "/forum"] },
    { label: "Contact", to: "/contact" },
];
