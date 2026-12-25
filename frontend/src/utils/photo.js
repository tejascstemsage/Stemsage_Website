const OWN = "https://stemsage.cc";

/* One photo address from the admin panel, in the sizes the pages need. The website's
   own photos have a smaller "-900" copy; uploads get theirs from Cloudinary. */
export function photo(url) {
    if (!url) return { src: null, small: null, original: null };
    const original = url.startsWith(`${OWN}/`) ? url.slice(OWN.length) : url;
    let src = original;
    let small = original;
    if (/^\/images\/(products|gallery)\//.test(original)) small = original.replace(/\.webp$/, "-900.webp");
    else if (/^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/(v\d+\/)?stemsage/.test(original)) {
        const at = (w) => original.replace("/image/upload/", `/image/upload/f_auto,q_auto,c_limit,w_${w}/`);
        src = at(1880);
        small = at(900);
    }
    // ready: our own product photos already have the section's background colour
    return { src, small, original, ready: original.startsWith("/images/products/"), set: small === src ? undefined : `${small} 900w, ${src} 1880w` };
}
