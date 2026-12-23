import { Link } from "react-router-dom";
import { productImage } from "../../data/catalog";

/* Product tile for the Products and Courses pages. */
function ProductCard({ product }) {
    const src = "image" in product ? product.image : productImage(product.slug);
    const small = "image" in product ? undefined : `${productImage(product.slug, true)} 900w, ${src} 1881w`;
    return (
        <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="aspect-[9/4] bg-[#FDECEB]">
                {src && <img src={src} srcSet={small} sizes="(min-width: 1024px) 600px, 100vw" alt={product.title} loading="lazy" className="h-full w-full object-cover" />}
            </div>
            <div className="flex flex-1 flex-col p-6 sm:p-8">
                <h3 className="text-2xl font-extrabold leading-tight tracking-tight text-slate-900">{product.title}</h3>
                <ul className="mt-5 grid gap-x-8 gap-y-2.5 text-[15px] leading-snug text-slate-700 sm:grid-cols-2">
                    {product.features.map((f) => <li key={f}>{f}</li>)}
                </ul>
                <p className="mt-6 text-sm leading-relaxed text-slate-500">{product.tags.join(", ")}</p>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-7">
                    <p className="text-xl font-extrabold tracking-tight text-slate-900">{product.priceLabel}</p>
                    <Link to={product.ctaLink} className="rounded-lg bg-red-600 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-red-700">{product.cta}</Link>
                </div>
            </div>
        </article>
    );
}

export default ProductCard;
