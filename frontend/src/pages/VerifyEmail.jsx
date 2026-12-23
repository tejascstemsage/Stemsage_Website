import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthShell from "../components/auth/AuthShell";
import { LINK, tokenFrom } from "../components/auth/authText";
import { verifyEmail } from "../services/authService";

/* Opened from the confirmation email. A click is needed, because some mail programs
   open every link by themselves and would use it up. */
function VerifyEmail() {
    const navigate = useNavigate();
    const token = tokenFrom(useLocation().hash);
    const [busy, setBusy] = useState(false);
    const [problem, setProblem] = useState(token ? null : "This link is not complete. Please open it again from your email.");

    const confirm = async () => {
        setBusy(true); setProblem(null);
        try {
            await verifyEmail(token);
            navigate("/login", { replace: true, state: { notice: "Your email is confirmed. You can log in now." } });
        } catch (e) { setProblem(e.message); setBusy(false); }
    };
    return (
        <AuthShell before="Confirm Your" red="Email" text="One last step to finish creating your STEMSAGE account.">
            {token && <button type="button" onClick={confirm} disabled={busy} className="btn btn-red mt-8 w-full">{busy ? "Confirming..." : "Confirm My Email"}</button>}
            {problem && <p role="alert" className="mt-6 text-base font-medium leading-relaxed text-red-600">{problem}</p>}
            {problem && <p className="mt-3 text-base leading-relaxed text-slate-700"><Link to="/login" className={LINK}>Log in</Link> with your email and password, and we can send you a new link.</p>}
        </AuthShell>
    );
}

export default VerifyEmail;
