import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import SectionTitle from "../common/SectionTitle";
import GoogleAuthButton from "./GoogleAuthButton";
import { useAuth } from "../../context/AuthContext";

const COPY = {
    login: {
        before: "Welcome", red: "Back", button: "Log in with Google",
        text: "Log in to write on the STEMSAGE blog and keep your profile up to date.",
        ask: "New here?", other: "Create an account", to: "/signup",
    },
    signup: {
        before: "Join", red: "STEMSAGE", button: "Sign up with Google",
        text: "Create a free account to write on the STEMSAGE blog and have your own profile.",
        ask: "Already have an account?", other: "Log in", to: "/login",
    },
};

const LINK = "whitespace-nowrap font-bold text-slate-900 underline decoration-red-600 decoration-2 underline-offset-4 hover:text-red-600";

/* Log In and Sign Up share one screen. Customers use Google; the server has no
   email and password login for them, so no such button is shown. */
function AuthPage({ mode }) {
    const [error, setError] = useState(null);
    const { isAuthenticated } = useAuth();
    const from = useLocation().state?.from;
    const c = COPY[mode];
    if (isAuthenticated) return <Navigate to={from ?? "/"} replace />;

    return (
        <main className="grid bg-white lg:min-h-[calc(100svh-73px)] lg:grid-cols-[1fr_1.1fr]">
            <div className="flex items-center px-5 py-14 sm:px-8 sm:py-20 lg:pl-[max(32px,calc((100vw-1280px)/2))] lg:pr-16">
                <div className="mx-auto w-full max-w-[400px] lg:mx-0">
                    <SectionTitle as="h1" align="left" before={c.before} red={c.red} text={c.text} />
                    <div className="mt-9"><GoogleAuthButton buttonText={c.button} onError={setError} /></div>
                    {error && <p role="alert" className="mt-4 text-base font-medium leading-relaxed text-red-600">{error}</p>}
                    <p className="mt-4 text-[15px] leading-relaxed text-slate-600">We use Google to log you in, so there is no new password to remember.</p>
                    <p className="mt-8 border-t border-slate-300 pt-6 text-base text-slate-700">
                        {c.ask} <Link to={c.to} state={from ? { from } : undefined} replace className={LINK}>{c.other}</Link>
                    </p>
                    <p className="mt-3 text-base leading-relaxed text-slate-700">You do not need an account to <Link to="/store" className={LINK}>order a kit</Link> or <Link to="/#book-demo" className={LINK}>book a demo</Link>.</p>
                </div>
            </div>
            <div className="relative hidden lg:block">
                <img src="/images/moments/circuit.webp" alt="Three students wire up a circuit together" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: "50% 30%" }} />
            </div>
        </main>
    );
}

export default AuthPage;
