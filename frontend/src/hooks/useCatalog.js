import { useEffect, useState } from "react";
import { CATALOG, titleKey } from "../data/catalog";
import { getProducts } from "../services/productService";
import { formatPrice, mapApiProduct } from "../utils/productHelpers";

const toItem = (p, db) => {
    const price = db ? Number(db.price) || null : p.price;
    const canBuy = Boolean(db && price);
    return {
        ...p,
        priceLabel: formatPrice(price),
        cta: canBuy ? "Buy Now" : "Enquire Now",
        ctaLink: canBuy ? `/checkout/${db._id}` : "/contact",
    };
};

/* The six promoted products (always available at once), plus any other product
   that has been added in the admin panel. */
export function useCatalog() {
    const [state, setState] = useState(() => ({ items: CATALOG.map((p) => toItem(p)), extra: [] }));
    useEffect(() => {
        let live = true;
        getProducts({ limit: 50 }).then((rows) => {
            if (!live || !rows.length) return;
            const known = new Set(CATALOG.map((p) => titleKey(p.title)));
            setState({
                items: CATALOG.map((p) => toItem(p, rows.find((r) => titleKey(r.title) === titleKey(p.title)))),
                extra: rows.filter((r) => !known.has(titleKey(r.title))).map((r, i) => {
                    const m = mapApiProduct(r, i);
                    return { slug: m.id, title: m.title, image: m.image, features: m.features, tags: m.tags, priceLabel: m.price, cta: m.cta, ctaLink: m.ctaLink };
                }),
            });
        }).catch(() => {});
        return () => { live = false; };
    }, []);
    return state;
}
