import SectionTitle from "../common/SectionTitle";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useProducts } from "../../hooks/useContent";

/* One product at a time. The section takes the photos' own background colour, so
   each product stands on the page instead of inside a picture box. */
function OurProducts() {
    const items = useProducts().filter((p) => p.home);
    const [chosen, setAt] = useState(0);
    const at = Math.min(chosen, Math.max(0, items.length - 1));
    const tabs = useRef(null);
    const touch = useRef(null);

    if (!items.length) return null;

    const show = (i) => {
        const n = (i + items.length) % items.length;
        setAt(n);
        const bar = tabs.current;
        const tab = bar?.children[n];
        if (tab) bar.scrollTo({ left: tab.offsetLeft - (bar.clientWidth - tab.clientWidth) / 2, behavior: "smooth" });
    };
    const onTouchEnd = (e) => {
        const d = e.changedTouches[0].clientX - touch.current.x;
        const dy = e.changedTouches[0].clientY - touch.current.y;
        if (Math.abs(d) > 50 && Math.abs(d) > Math.abs(dy) * 1.5) show(at + (d < 0 ? 1 : -1));
    };
    const arrow = "flex h-12 w-12 items-center justify-center rounded-full border border-slate-900/20 text-slate-900 transition-colors hover:border-red-600 hover:bg-red-600 hover:text-white";

    return (
        <section className="overflow-hidden band-y bg-[#FDECEB]" aria-roledescription="carousel" aria-label="Our product range">
            <div className="band-x">
                <SectionTitle before="Explore Our" red="Product Range" />

                <div ref={tabs} role="tablist" aria-label="Products" className="relative mt-7 flex gap-7 overflow-x-auto border-b border-slate-900/15 [scrollbar-width:none] sm:mt-9 lg:justify-between lg:gap-4">
                    {items.map((p, i) => (
                        <button key={p.slug} type="button" role="tab" id={`tab-${p.slug}`} aria-selected={i === at} aria-controls={`panel-${p.slug}`} onClick={() => show(i)}
                            className={`-mb-px shrink-0 whitespace-nowrap border-b-[3px] pb-3.5 pt-2 text-[15px] font-bold transition-colors sm:text-base ${i === at ? "border-red-600 text-slate-900" : "border-transparent text-slate-600 hover:text-slate-900"}`}>
                            {p.short}
                        </button>
                    ))}
                </div>

                {/* On desktop all products share one cell, so the height never jumps. On phones only
                    the open one takes space, so a short product leaves no gap under it. */}
                <div className="grid" onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }} onTouchEnd={onTouchEnd}>
                    {items.map((p, i) => {
                        const on = i === at;
                        return (
                            <div key={p.slug} role="tabpanel" id={`panel-${p.slug}`} aria-labelledby={`tab-${p.slug}`} inert={!on}
                                className={`col-start-1 row-start-1 grid content-start items-center gap-x-10 lg:content-center transition-opacity duration-500 lg:grid-cols-[1.55fr_1fr] ${on ? "opacity-100" : "pointer-events-none opacity-0 max-lg:hidden"}`}>
                                <div className={`product-photo -mx-5 self-start transition-transform duration-700 ease-out sm:-mx-8 lg:mr-0 lg:self-center ${on ? "" : "translate-x-8"}`}>
                                    <img src={p.photo.src} srcSet={p.photo.set} sizes="(min-width: 1024px) 860px, 100vw"
                                        alt={p.title} width="1881" height="836" loading="lazy" className={`block aspect-[9/4] w-full ${p.photo.ready ? "object-cover" : "object-contain p-4"}`} />
                                </div>
                                <div className="flex flex-col self-start pb-4 pt-4 lg:self-center lg:py-6">
                                    <h3 className="text-3xl font-extrabold leading-[1.1] tracking-tight text-slate-900 sm:text-4xl">{p.title}</h3>
                                    <ul className="mt-6 space-y-2.5 text-base leading-snug text-slate-800 sm:text-[17px]">
                                        {p.features.map((f) => <li key={f}>{f}</li>)}
                                    </ul>
                                    <p className="mt-6 text-sm leading-relaxed text-slate-600">{p.tags.join(", ")}</p>
                                    <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
                                        <p className="text-2xl font-extrabold tracking-tight text-slate-900">{p.priceLabel}</p>
                                        <Link to={p.ctaLink} state={p.ctaLink === "/contact" ? { product: p.title } : undefined} className="btn btn-red">{p.cta}</Link>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="mt-6 flex items-center justify-between gap-4 lg:mt-2">
                    <Link to="/store" className="tap border-b-2 border-red-600 pb-1 text-base font-bold text-slate-900 hover:text-red-600">See all products</Link>
                    <div className="flex gap-3">
                        <button type="button" onClick={() => show(at - 1)} aria-label="Previous product" className={arrow}><ChevronLeft className="h-5 w-5" /></button>
                        <button type="button" onClick={() => show(at + 1)} aria-label="Next product" className={arrow}><ChevronRight className="h-5 w-5" /></button>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default OurProducts;
