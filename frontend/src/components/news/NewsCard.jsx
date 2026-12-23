import { useState } from "react";

/* One news story. size: "lead" (big), "row" (picture beside the text) or "card".
   Pictures keep the 2:1 shape of the banners, so their text is not cut off. */
const TITLE = {
    lead: "mt-3 text-2xl sm:text-3xl",
    row: "mt-2 text-lg sm:text-xl",
    card: "mt-2.5 text-xl",
};

function NewsCard({ item, size = "card", as: Heading = "h3" }) {
    const [broken, setBroken] = useState(false);
    const row = size === "row";
    const external = /^https?:/.test(item.link ?? "");
    return (
        <article className={row ? "sm:grid sm:grid-cols-[1fr_1.15fr] sm:items-center sm:gap-6" : ""}>
            <div className="aspect-[2/1] overflow-hidden rounded-2xl bg-slate-200">
                {item.image && !broken && <img src={item.image} alt="" loading="lazy" onError={() => setBroken(true)} className="h-full w-full object-cover" />}
            </div>
            <div className={row ? "mt-4 sm:mt-0" : "mt-5"}>
                <p className="text-sm font-semibold text-slate-600"><span className="mr-3 font-bold text-red-600">{item.tag}</span>{item.date && <span className="inline-block whitespace-nowrap">{item.date}</span>}</p>
                <Heading className={`${TITLE[size]} text-pretty font-extrabold leading-snug tracking-tight text-slate-900`}>
                    {item.link
                        ? <a href={item.link} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="underline decoration-red-600 decoration-2 underline-offset-4 hover:text-red-600">{item.title}</a>
                        : item.title}
                </Heading>
            </div>
        </article>
    );
}

export default NewsCard;
