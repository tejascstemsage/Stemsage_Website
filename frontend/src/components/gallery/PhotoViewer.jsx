import { useLayoutEffect, useRef, useState } from "react";

/* One photo at full size. Arrow keys, a swipe or the buttons move through the event. */
function PhotoViewer({ album, start, onClose }) {
    const box = useRef(null);
    const touch = useRef(null);
    const [at, setAt] = useState(start);
    const photos = album.photos;
    const many = photos.length > 1;
    const move = (step) => setAt((i) => (i + step + photos.length) % photos.length);

    // layout effect: it closes the dialog while it is still on the page, so focus returns to the photo
    useLayoutEffect(() => {
        const dialog = box.current;
        dialog.showModal();
        document.documentElement.style.overflow = "hidden";
        return () => { document.documentElement.style.overflow = ""; dialog.close(); };
    }, []);

    const keys = (e) => {
        if (!many) return;
        if (e.key === "ArrowRight") move(1);
        if (e.key === "ArrowLeft") move(-1);
    };
    const swipe = (e) => {
        const dx = e.changedTouches[0].clientX - (touch.current ?? e.changedTouches[0].clientX);
        if (many && Math.abs(dx) > 50) move(dx < 0 ? 1 : -1);
    };
    const button = "min-h-11 cursor-pointer rounded-lg border-2 border-white/40 px-5 text-base font-bold text-white hover:bg-white hover:text-navy-900";
    return (
        <dialog ref={box} onCancel={(e) => { e.preventDefault(); onClose(); }} onKeyDown={keys} aria-label={album.title}
            className="m-0 h-dvh max-h-none w-full max-w-none bg-navy-900 text-white backdrop:bg-navy-900">
            <div className="flex h-full flex-col">
                <div className="flex items-center justify-between gap-6 px-5 py-4 sm:px-8">
                    <p className="text-base font-bold">{album.title}</p>
                    <button type="button" onClick={onClose} className={button}>Close</button>
                </div>
                <div className="flex min-h-0 flex-1 items-center justify-center sm:px-8" onTouchStart={(e) => { touch.current = e.touches[0].clientX; }} onTouchEnd={swipe}>
                    <img key={photos[at].src} src={photos[at].src} alt={photos[at].caption} className="max-h-full max-w-full object-contain" />
                </div>
                <div className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
                    <p aria-live="polite" className="text-base leading-snug sm:text-lg">{photos[at].caption}</p>
                    {many && <div className="flex shrink-0 gap-3"><button type="button" onClick={() => move(-1)} className={`${button} flex-1`}>Previous</button><button type="button" onClick={() => move(1)} className={`${button} flex-1`}>Next</button></div>}
                </div>
            </div>
        </dialog>
    );
}

export default PhotoViewer;
