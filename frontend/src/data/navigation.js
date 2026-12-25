/* The short courses as first published. Edited in the admin panel; this copy shows only until that has loaded once. */
export const SHORT_COURSES = [
    { category: "Electronics", title: "Basic Electronics" },
    { category: "Electronics", title: "Fundamentals of Electronics" },
    { category: "Electronics", title: "Digital Electronics" },
    { category: "Internet of Things", title: "Play with Sensors" },
    { category: "Internet of Things", title: "IoT Master Class" },
    { category: "Internet of Things", title: "Industrial IoT Training" },
    { category: "Robotics", title: "DIY Robotics" },
    { category: "Robotics", title: "Advanced Robotics Master Class" },
    { category: "Robotics", title: "Simulation Robotics Class" },
    { category: "3D Design", title: "3D Designing Master Class" },
    { category: "3D Design", title: "3D Animation Course" },
];

/* What the header shows. Services, products and courses come from the admin panel. */
export const NEWS_LINKS = [
    { label: "News & Highlights", text: "What we have been doing lately", to: "/news" },
    { label: "Gallery", text: "Photos from our sessions", to: "/gallery" },
    { label: "Blog", text: "Ideas and stories from the community", to: "/blog" },
];

export const NAV = [
    { label: "Services", to: "/services", panel: "services", all: "See all services" },
    { label: "Products", to: "/store", panel: "products", all: "See all products", more: { label: "Your orders", to: "/orders" } },
    { label: "Courses", to: "/courses", panel: "courses", all: "See all courses" },
    { label: "About", to: "/about" },
    { label: "News", to: "/news", panel: "news", also: ["/gallery", "/blog"] },
    { label: "Contact", to: "/contact" },
];
