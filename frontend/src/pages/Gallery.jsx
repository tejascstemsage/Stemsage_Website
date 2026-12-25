import { useEffect, useState, useSyncExternalStore } from "react";
import DemoBand from "../components/common/DemoBand";
import Footer from "../components/common/Footer";
import PageTop from "../components/common/PageTop";
import Album from "../components/gallery/Album";
import PhotoViewer from "../components/gallery/PhotoViewer";
import { ALBUMS, withUploads, yearOf } from "../data/gallery";
import { getGalleryImages } from "../services/galleryService";

/* How wide a row of photos is compared to its height: fewer photos in a row on phones. */
const rowShape = () => (window.innerWidth < 640 ? 1.9 : window.innerWidth < 1024 ? 2.9 : 3.9);
const onResize = (fn) => { window.addEventListener("resize", fn); return () => window.removeEventListener("resize", fn); };

function Gallery() {
    const [albums, setAlbums] = useState(ALBUMS);
    const [year, setYear] = useState("All");
    const [open, setOpen] = useState(null); // { album, start }
    const target = useSyncExternalStore(onResize, rowShape);

    // photos added in the admin panel
    useEffect(() => {
        let live = true;
        getGalleryImages().then((rows) => { if (live) setAlbums(withUploads(rows)); }).catch(() => {});
        return () => { live = false; };
    }, []);

    const years = [...new Set(albums.map(yearOf).filter(Boolean))].sort().reverse();
    const shown = albums.filter((a) => year === "All" || yearOf(a) === year);

    return (
        <main className="overflow-x-hidden bg-white">
            <PageTop before="Our" red="Gallery" text="Photos from our camps, workshops and training sessions. Choose any photo to see it full size." />
            <section className="band-y bg-white">
                <div className="band-x">
                    <div role="group" aria-label="Choose a year" className="mb-10 flex gap-7 overflow-x-auto [scrollbar-width:none]">
                        {["All", ...years].map((y) => (
                            <button key={y} type="button" aria-pressed={y === year} onClick={() => setYear(y)}
                                className={`min-h-11 min-w-9 cursor-pointer whitespace-nowrap border-b-[3px] text-base font-bold ${y === year ? "border-red-600 text-slate-900" : "border-transparent text-slate-600 hover:text-red-600"}`}>{y}</button>
                        ))}
                    </div>
                    {shown.map((a) => <Album key={`${a.title}-${a.date}`} album={a} target={target} onOpen={(start) => setOpen({ album: a, start })} />)}
                </div>
            </section>
            <div className="bg-mist *:bg-transparent"><DemoBand title="Want a session like these at your school?" /></div>
            <Footer />
            {open && <PhotoViewer album={open.album} start={open.start} onClose={() => setOpen(null)} />}
        </main>
    );
}

export default Gallery;
