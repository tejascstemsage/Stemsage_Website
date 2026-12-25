import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import AuthField from "./AuthField";
import AuthShell from "./AuthShell";
import GoogleAuthButton from "./GoogleAuthButton";
import ResendLink from "./ResendLink";
import { LINK, isEmail } from "./authText";
import { useAuth } from "../../context/AuthContext";
import { loginWithEmail, register } from "../../services/authService";

const COPY = {
    login: { before: "Welcome", red: "Back", text: "Log in to write on the STEMSAGE blog and keep your profile up to date.", google: "Log in with Google", submit: "Log In", busy: "Logging in...", ask: "New here?", other: "Create an account", to: "/signup" },
    signup: { before: "Create Your", red: "Account", text: "It is free. Write on the STEMSAGE blog and have your own profile.", google: "Sign up with Google", submit: "Create Account", busy: "Creating your account...", ask: "Already have an account?", other: "Log in", to: "/login" },
};

/* Log In and Sign Up: Google, or email and password. */
function AuthPage({ mode }) {
    const c = COPY[mode];
    const signup = mode === "signup";
    const { isAuthenticated, login } = useAuth();
    const { state } = useLocation();
    const form = useRef(null);
    const done = useRef(null);
    const [values, setValues] = useState({ name: "", email: state?.email ?? "", password: "" });
    const [errors, setErrors] = useState({});
    const [problem, setProblem] = useState(null);     // { text, resend }
    const [busy, setBusy] = useState(false);
    const [mailed, setMailed] = useState(false);
    useEffect(() => { if (mailed) done.current?.focus(); }, [mailed]);

    if (isAuthenticated) return <Navigate to={state?.from ?? "/"} replace />;

    const field = (key) => ({
        id: key, value: values[key], error: errors[key],
        onChange: (e) => { setValues((v) => ({ ...v, [key]: e.target.value })); if (errors[key]) setErrors((x) => ({ ...x, [key]: undefined })); },
    });
    const submit = async (e) => {
        e.preventDefault();
        const found = {};
        if (signup && values.name.trim().length < 2) found.name = "Please enter your name.";
        if (!isEmail(values.email)) found.email = "Enter a valid email address.";
        if (signup ? values.password.length < 8 : !values.password) found.password = signup ? "Use at least 8 characters." : "Enter your password.";
        setErrors(found); setProblem(null);
        const first = ["name", "email", "password"].find((k) => found[k]);
        if (first) { form.current.elements[first].focus(); return; }
        setBusy(true);
        try {
            if (signup) {
                await register(values.name.trim(), values.email.trim(), values.password);
                setMailed(true);
            } else {
                const res = await loginWithEmail(values.email.trim(), values.password);
                await login(res.data.token, res.data.user);
                return; // the page changes by itself
            }
        } catch (err) {
            setProblem({ text: err.message, resend: err.data?.code === "EMAIL_NOT_VERIFIED" });
        }
        setBusy(false);
    };

    if (mailed) {
        return (
            <AuthShell before="Check Your" red="Email">
                <div ref={done} tabIndex={-1} role="status" className="outline-none">
                    <p className="mt-5 text-lg leading-relaxed text-slate-600">We sent a link to <span className="break-all font-bold text-slate-900">{values.email.trim()}</span>. Open it to finish creating your account. It works for 24 hours.</p>
                    <p className="mt-6 border-t border-slate-300 pt-6 text-base leading-relaxed text-slate-700">Nothing there? Look in your spam folder, or <ResendLink email={values.email.trim()} />.</p>
                    <button type="button" onClick={() => setMailed(false)} className="btn btn-line mt-7">Use a Different Email</button>
                </div>
            </AuthShell>
        );
    }
    return (
        <AuthShell before={c.before} red={c.red} text={c.text}>
            {state?.notice && <p role="status" className="mt-6 rounded-lg bg-mist px-4 py-3.5 text-base font-bold text-slate-900">{state.notice}</p>}
            <div className="mt-7"><GoogleAuthButton buttonText={c.google} onError={(t) => setProblem(t ? { text: t } : null)} /></div>
            <p className="my-5 flex items-center gap-4 text-[15px] text-slate-600 before:h-px before:flex-1 before:bg-slate-300 after:h-px after:flex-1 after:bg-slate-300">or use your email</p>
            <form ref={form} onSubmit={submit} noValidate className="space-y-5">
                {signup && <AuthField label="Your name" autoComplete="name" maxLength={100} {...field("name")} />}
                <AuthField label="Email address" type="email" autoComplete="email" inputMode="email" maxLength={254} {...field("email")} />
                <AuthField label="Password" type="password" autoComplete={signup ? "new-password" : "current-password"} maxLength={72} help={signup ? "At least 8 characters." : undefined}
                    side={signup ? null : <Link to="/forgot-password" state={{ email: values.email }} className="tap text-[15px] font-bold text-slate-700 underline underline-offset-4 hover:text-red-600">Forgot password?</Link>} {...field("password")} />
                {problem && <p role="alert" className="text-base font-medium leading-relaxed text-red-600">{problem.text} {problem.resend && <ResendLink email={values.email.trim()} />}</p>}
                {signup && <p className="text-[15px] leading-relaxed text-slate-600">When you create an account, you agree to our <Link to="/terms" target="_blank" className="font-bold text-slate-900 underline underline-offset-4 hover:text-red-600">Terms</Link> and <Link to="/privacy" target="_blank" className="font-bold text-slate-900 underline underline-offset-4 hover:text-red-600">Privacy Policy</Link>.</p>}
                <button type="submit" disabled={busy} className="btn btn-red w-full">{busy ? c.busy : c.submit}</button>
            </form>
            <p className="mt-7 border-t border-slate-300 pt-5 text-base text-slate-700">{c.ask} <Link to={c.to} state={state?.from ? { from: state.from } : undefined} replace className={LINK}>{c.other}</Link></p>
            <p className="mt-3 text-base leading-relaxed text-slate-700">You do not need an account to <Link to="/store" className={LINK}>order a kit</Link> or <Link to="/#book-demo" className={LINK}>book a demo</Link>.</p>
        </AuthShell>
    );
}

export default AuthPage;
