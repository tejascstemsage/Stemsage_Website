/* What the header shows. Services and products come from the admin panel. */
export const NEWS_LINKS = [
    { label: "News & Highlights", text: "What we have been doing lately", to: "/news" },
    { label: "Gallery", text: "Photos from our sessions", to: "/gallery" },
    { label: "Blog", text: "Ideas and stories from the community", to: "/blog" },
];

export const NAV = [
    { label: "Services", to: "/services", panel: "services", all: "See all services" },
    { label: "Products", to: "/store", panel: "products", all: "See all products", more: { label: "Your orders", to: "/orders" } },
    { label: "About", to: "/about" },
    { label: "News", to: "/news", panel: "news", also: ["/gallery", "/blog"] },
    { label: "Contact", to: "/contact" },
];
