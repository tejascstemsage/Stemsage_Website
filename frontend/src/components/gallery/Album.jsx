import { useState } from "react";
import { toRows } from "../../data/gallery";

/* One event: what and where on top, then its photos in full-width rows, never cropped. */
function Album({ album, target, onOpen }) {
    const [ratios, setRatios] = useState({}); // real shapes of photos added in the admin panel
    const photos = album.photos.map((p, i) => ({ ...p, i, ratio: p.ratio || ratios[p.src] || 0 }));
    return (
        <article className="border-t-2 border-navy-900 pb-14 pt-7 last:pb-0 sm:pb-20 sm:pt-9">
            <div className="flex flex-col gap-x-10 gap-y-2 lg:flex-row lg:items-baseline lg:justify-between">
                <h2 className="text-balance text-2xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-[32px]">{album.title}</h2>
                {album.date && <p className="shrink-0 text-base font-bold text-red-600">{album.date}</p>}
            </div>
            {album.place && <p className="mt-2 text-base text-slate-600 sm:text-lg">{album.place}</p>}
            {album.text && <p className="mt-1 text-base text-slate-600">{album.text}</p>}
            <div className="mt-6 space-y-2.5 sm:mt-7 sm:space-y-4">
                {toRows(photos, target).map((row) => (
                    <div key={row[0].src} className="flex gap-2.5 sm:gap-4">
                        {row.map((p) => (
                            <button key={p.src} type="button" onClick={() => onOpen(p.i)} aria-label={`Open photo: ${p.caption || album.title}`} style={{ flexGrow: p.ratio || 4 / 3, aspectRatio: p.ratio || 4 / 3 }}
                                className="group min-w-0 basis-0 cursor-pointer overflow-hidden rounded-xl bg-slate-200 sm:rounded-2xl">
                                <img src={p.small} alt="" loading="lazy" onLoad={(e) => { const { naturalWidth: w, naturalHeight: h } = e.target; if (!album.photos[p.i].ratio && h) setRatios((r) => (r[p.src] ? r : { ...r, [p.src]: w / h })); }}
                                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]" />
                            </button>
                        ))}
                    </div>
                ))}
            </div>
        </article>
    );
}

export default Album;
