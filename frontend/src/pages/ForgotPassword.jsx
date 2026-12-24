import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import AuthField from "../components/auth/AuthField";
import AuthShell from "../components/auth/AuthShell";
import { LINK, isEmail } from "../components/auth/authText";
import { forgotPassword } from "../services/authService";

function ForgotPassword() {
    const [email, setEmail] = useState(useLocation().state?.email ?? "");
    const [error, setError] = useState(null);
    const [problem, setProblem] = useState(null);
    const [status, setStatus] = useState("idle"); // idle | busy | sent
    const done = useRef(null);
    useEffect(() => { if (status === "sent") done.current?.focus(); }, [status]);

    const submit = async (e) => {
        e.preventDefault(); setProblem(null);
        if (!isEmail(email)) { setError("Enter a valid email address."); e.currentTarget.elements.email.focus(); return; }
        setStatus("busy");
        try { await forgotPassword(email.trim()); setStatus("sent"); } catch (err) { setProblem(err.message); setStatus("idle"); }
    };
    if (status === "sent") {
        return (
            <AuthShell before="Check Your" red="Email">
                <div ref={done} tabIndex={-1} role="status" className="pop-in outline-none">
                    <p className="mt-5 text-lg leading-relaxed text-slate-600">If <span className="break-all font-bold text-slate-900">{email.trim()}</span> has a STEMSAGE account, we sent a link to set a new password. It works for 1 hour.</p>
                    <p className="mt-6 border-t border-slate-300 pt-6 text-base text-slate-700">Nothing there? Look in your spam folder. <Link to="/login" className={LINK}>Back to log in</Link></p>
                </div>
            </AuthShell>
        );
    }
    return (
        <AuthShell before="Forgot Your" red="Password?" text="Enter your email and we will send you a link to set a new one.">
            <form onSubmit={submit} noValidate className="mt-8 space-y-5">
                <AuthField id="email" label="Email address" type="email" autoComplete="email" inputMode="email" maxLength={254} value={email} error={error} onChange={(e) => { setEmail(e.target.value); setError(null); }} />
                {problem && <p role="alert" className="text-base font-medium text-red-600">{problem}</p>}
                <button type="submit" disabled={status === "busy"} className="btn btn-red w-full">{status === "busy" ? "Sending..." : "Send the Link"}</button>
            </form>
            <p className="mt-7 border-t border-slate-300 pt-5 text-base text-slate-700">Remembered it? <Link to="/login" className={LINK}>Log in</Link></p>
        </AuthShell>
    );
}

export default ForgotPassword;
