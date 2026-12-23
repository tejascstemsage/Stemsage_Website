import { Link } from "react-router-dom";
import { productImage } from "../../data/catalog";

/* Product tile for the Products and Courses pages. */
function ProductCard({ product }) {
    const src = "image" in product ? product.image : productImage(product.slug);
    const small = "image" in product ? undefined : `${productImage(product.slug, true)} 900w, ${src} 1881w`;
    return (
        <article id={product.slug} className="flex h-full scroll-mt-24 flex-col overflow-hidden rounded-2xl border-2 border-slate-300 bg-white">
            <div className="aspect-[9/4] border-b-2 border-slate-300 bg-[#FDECEB]">
                {src && <img src={src} srcSet={small} sizes="(min-width: 1024px) 600px, 100vw" alt={product.title} loading="lazy" className="h-full w-full object-cover" />}
            </div>
            <div className="flex flex-1 flex-col p-5 sm:p-8">
                <h3 className="text-2xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-3xl">{product.title}</h3>
                <ul className="mt-5 grid gap-x-8 gap-y-2.5 text-base leading-snug text-slate-700 sm:grid-cols-2">
                    {product.features.map((f) => <li key={f}>{f}</li>)}
                </ul>
                <p className="mb-6 mt-5 text-sm leading-relaxed text-slate-600">{product.tags.join(", ")}</p>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-300 pt-5">
                    <p className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">{product.priceLabel}</p>
                    <Link to={product.ctaLink} state={product.ctaLink === "/contact" ? { product: product.title } : undefined} className="btn btn-red btn-sm">{product.cta}</Link>
                </div>
            </div>
        </article>
    );
}

export default ProductCard;
