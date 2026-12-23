/* The one title style for every home page section: same size, weight and
   spacing, with one part in red. Centred over full-width sections, left-aligned
   when the title sits beside a picture (align="left"); onDark for navy sections. */
function SectionTitle({ before = "", red, after = "", text, align = "center", onDark = false, as: Heading = "h2" }) {
    const centre = align === "center";
    return (
        <div className={centre ? "mx-auto max-w-4xl text-center" : "text-left"}>
            <Heading className={`text-balance text-[32px] font-extrabold leading-[1.15] tracking-tight sm:text-[42px] lg:text-5xl lg:leading-[1.15] ${onDark ? "text-white!" : "text-slate-900"}`}>
                {before} <span className={onDark ? "text-[#FF7A63]" : "text-red-600"}>{red}</span> {after}
            </Heading>
            {text && <p className={`mt-5 text-base leading-relaxed sm:text-lg ${onDark ? "text-slate-200" : "text-slate-600"} ${centre ? "mx-auto max-w-3xl" : "max-w-xl"}`}>{text}</p>}
        </div>
    );
}

export default SectionTitle;
