import { useState } from "react";
import { LINK } from "./authText";
import { resendVerification } from "../../services/authService";

/* "Send it again" for the confirmation email. */
function ResendLink({ email }) {
    const [state, setState] = useState("idle"); // idle | busy | sent | error text
    if (state === "sent") return <span className="font-bold text-slate-900">We sent a new link</span>;
    return (
        <>
            <button type="button" disabled={state === "busy"} className={`${LINK} cursor-pointer`}
                onClick={async () => { setState("busy"); try { await resendVerification(email); setState("sent"); } catch (e) { setState(e.message); } }}>
                {state === "busy" ? "sending..." : "send the link again"}
            </button>
            {!["idle", "busy"].includes(state) && <span role="alert" className="mt-2 block font-medium text-red-600">{state}</span>}
        </>
    );
}

export default ResendLink;
