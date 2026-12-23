import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Footer from "../components/common/Footer";
import ProductCard from "../components/common/ProductCard";
import { titleKey } from "../data/catalog";
import { useCatalog } from "../hooks/useCatalog";
import { getCourses } from "../services/courseService";

import bannerBg from "../assets/services/Courses.png";
import eduKitBg from "../assets/Edu-kit.webp";

function Courses() {
  const [courses, setCourses] = useState([]);
  const { items } = useCatalog();
  const main = items.filter((p) => p.course);

  // Courses added in the admin panel are listed after the two main programmes
  useEffect(() => {
    let live = true;
    getCourses().then((rows) => { if (live && rows) setCourses(rows); }).catch(() => {});
    return () => { live = false; };
  }, []);
  const known = new Set(main.map((p) => titleKey(p.title)));
  const more = courses.filter((c) => !known.has(titleKey(c.title)));

  return (
    <main className="w-full bg-white font-sans text-slate-800">
      {/* ─── Top Background Banner (Matching Services page style) ─── */}
      <div className="relative h-[280px] sm:h-[360px] md:h-[420px] w-full overflow-hidden bg-slate-900">
        <img
          src={bannerBg}
          alt="STEMSAGE Courses Banner"
          className="h-full w-full object-cover object-center opacity-85 blur-[1px]"
          onError={(e) => { e.currentTarget.src = eduKitBg; }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/60" />
      </div>

      {/* ─── Floating White Intro Box ─── */}
      <div className="relative z-10 mx-auto -mt-28 sm:-mt-36 md:-mt-48 max-w-4xl px-4 sm:px-6">
        <div className="bg-white border border-slate-200/90 shadow-xl px-6 py-10 sm:px-12 sm:py-14 md:px-16 text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight text-slate-900 mb-6">
            Our <span className="text-red-600 font-medium">Courses</span>
          </h1>
          <p className="mx-auto max-w-3xl text-sm sm:text-base md:text-lg leading-relaxed text-slate-600 font-normal">
            Hands-on robotics and electronics programs, taught on your campus.
          </p>
        </div>
      </div>

      <section className="mx-auto grid max-w-7xl gap-8 px-5 pt-16 sm:px-8 sm:pt-24 lg:grid-cols-2">
        {main.map((p) => <ProductCard key={p.slug} product={p} />)}
      </section>

      {more.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 pt-16 sm:px-8">
          <h2 className="mb-8 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">More courses</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {more.map((course) => (
              <div key={course._id ?? course.id ?? course.title} className="group relative flex flex-col rounded-xl bg-white border border-slate-200 overflow-hidden shadow-sm transition-all duration-300 hover:shadow-lg hover:border-red-200 hover:-translate-y-0.5">
                <div className="w-full h-48 overflow-hidden bg-slate-100 shrink-0 relative">
                  {course.coverImage ? (
                    <img
                      src={course.coverImage}
                      alt={course.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-slate-100 text-slate-400 text-xs font-semibold">
                      Course Image
                    </div>
                  )}
                </div>
                <div className="h-px bg-slate-100" />
                <div className="flex-1 flex flex-col justify-between px-5 pt-4 pb-5">
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900 leading-tight">{course.title}</h3>
                    <p className="mt-2 text-sm font-medium text-slate-600 leading-snug">{course.description}</p>
                  </div>
                  <div className="mt-5">
                    <Link
                      to="/courses"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-sm py-2.5 px-4 transition-all duration-300 shadow hover:shadow-md hover:scale-[1.02]"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Spacer for clean bottom margin */}
      <div className="pb-24 sm:pb-32" />

      {/* Footer */}
      <Footer />
    </main>
  );
}

export default Courses;
