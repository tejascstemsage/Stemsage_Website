import SectionTitle from "../common/SectionTitle";
import { useAdminContent } from "../../hooks/useAdminContent";
import { photo } from "../../utils/photo";

import cpLogo from "../../assets/association_logos/CP.png";
import droniLogo from "../../assets/association_logos/DroniCulture.webp";
import madariLogo from "../../assets/association_logos/MadariVeda.jpg";
import mentorLogo from "../../assets/association_logos/MentorPrep.webp";
import nmimsLogo from "../../assets/association_logos/NMIMS.svg";
import sesLogo from "../../assets/association_logos/SES.png";

/* Partners come from the admin panel. For the ones listed here we also know the
   size at which the logo looks as heavy as its neighbours.
   The files show only until the admin's logos have loaded once. */
const KNOWN = {
    "SVKM's NMIMS": { src: nmimsLogo, size: "h-[60px]" },
    "Shirpur Education Society": { src: sesLogo, size: "h-[96px]" },
    "Mukeshbhai R. Patel Military School": { src: cpLogo, size: "h-[96px]" },
    "DroniCulture Systems LLP": { src: droniLogo, size: "h-[44px]" },
    "Madari Veda": { src: madariLogo, size: "h-[56px] w-[150px] object-cover" }, // file has wide white margins
    "Mentor Prep": { src: mentorLogo, size: "h-[84px]" },
};
const FALLBACK = Object.entries(KNOWN).map(([name, k]) => ({ name, src: k.src }));

function Associations() {
    const items = useAdminContent("associations") ?? FALLBACK;
    if (!items.length) return null;

    return (
        <section className="band-y bg-white">
            <div className="band-x">
            <SectionTitle before="Our" red="Associations" text="The institutions and companies we work with." />
            <ul className="band-gap flex min-h-[180px] flex-wrap justify-center gap-y-10">
                {items.map((a) => {
                    const known = KNOWN[a.name];
                    return (
                        <li key={a._id ?? a.name} className="w-1/2 px-3 text-center sm:w-1/3 lg:w-1/6">
                            <div className="flex h-[100px] items-center justify-center">
                                <img src={a._id ? photo(a.src).small : a.src} alt="" loading="lazy" className={`max-w-full ${known?.size ?? "h-[72px]"} ${known?.size.includes("cover") ? "" : "object-contain"}`} />
                            </div>
                            <p className="mx-auto mt-5 max-w-[190px] text-balance text-[15px] font-bold leading-snug text-slate-900">{a.name}</p>
                        </li>
                    );
                })}
            </ul>
            </div>
        </section>
    );
}

export default Associations;
