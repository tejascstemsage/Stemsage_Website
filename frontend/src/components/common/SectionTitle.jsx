/* The one title style for every home page section: same size, weight and
   spacing, with one part in red. Centred over full-width sections, left-aligned
   when the title sits beside a picture (align="left"). */
function SectionTitle({ before = "", red, after = "", text, align = "center" }) {
    const centre = align === "center";
    return (
        <div className={centre ? "mx-auto max-w-4xl text-center" : "text-left"}>
            <h2 className="text-balance text-[32px] font-extrabold leading-[1.15] tracking-tight text-slate-900 sm:text-[42px] lg:text-5xl lg:leading-[1.15]">
                {before} <span className="text-red-600">{red}</span> {after}
            </h2>
            {text && <p className={`mt-5 text-base leading-relaxed text-slate-600 sm:text-lg ${centre ? "mx-auto max-w-3xl" : "max-w-xl"}`}>{text}</p>}
        </div>
    );
}

export default SectionTitle;
