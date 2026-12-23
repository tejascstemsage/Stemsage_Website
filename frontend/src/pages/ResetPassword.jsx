import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthField from "../components/auth/AuthField";
import AuthShell from "../components/auth/AuthShell";
import { LINK, tokenFrom } from "../components/auth/authText";
import { useAuth } from "../context/AuthContext";
import { resetPassword } from "../services/authService";

/* Opened from the "forgot password" email. */
function ResetPassword() {
    const navigate = useNavigate();
    const { logout } = useAuth();
    const token = tokenFrom(useLocation().hash);
    const [password, setPassword] = useState("");
    const [error, setError] = useState(null);
    const [bad, setBad] = useState(!token);
    const [busy, setBusy] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        if (password.length < 8) { setError("Use at least 8 characters."); e.currentTarget.elements.password.focus(); return; }
        setBusy(true); setError(null);
        try {
            await resetPassword(token, password);
            logout();
            navigate("/login", { replace: true, state: { notice: "Your new password is saved. You can log in now." } });
        } catch (err) {
            if (err.data?.code === "BAD_LINK") setBad(true); else setError(err.message);
            setBusy(false);
        }
    };
    if (bad) {
        return (
            <AuthShell before="This Link" red="Has Expired" text="Links to set a new password work once, and only for 1 hour.">
                <Link to="/forgot-password" className="btn btn-red mt-8">Get a New Link</Link>
            </AuthShell>
        );
    }
    return (
        <AuthShell before="Choose a" red="New Password" text="You will be logged out on all your devices and can log in with the new one.">
            <form onSubmit={submit} noValidate className="mt-8 space-y-5">
                <AuthField id="password" label="New password" type="password" autoComplete="new-password" maxLength={72} help="At least 8 characters." value={password} error={error} onChange={(e) => { setPassword(e.target.value); setError(null); }} />
                <button type="submit" disabled={busy} className="btn btn-red w-full">{busy ? "Saving..." : "Save New Password"}</button>
            </form>
            <p className="mt-7 border-t border-slate-300 pt-5 text-base text-slate-700">Remembered it? <Link to="/login" className={LINK}>Log in</Link></p>
        </AuthShell>
    );
}

export default ResetPassword;
