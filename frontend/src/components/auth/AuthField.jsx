import { useState } from "react";

/* One labelled input. Password fields get a Show / Hide button. */
function AuthField({ id, label, type = "text", error, help, side, ...input }) {
    const [show, setShow] = useState(false);
    const secret = type === "password";
    const about = [error && `${id}-error`, help && `${id}-help`].filter(Boolean).join(" ") || undefined;
    return (
        <div>
            <div className="flex items-baseline justify-between gap-4">
                <label htmlFor={id} className="text-[15px] font-bold text-slate-900">{label}</label>
                {side}
            </div>
            <div className="relative mt-2">
                <input id={id} name={id} type={secret && show ? "text" : type} aria-invalid={Boolean(error)} aria-describedby={about} {...input}
                    className={`h-[52px] w-full rounded-lg border-2 bg-white px-3.5 text-base text-slate-900 outline-none focus:border-navy-900 focus:ring-1 focus:ring-navy-900 ${secret ? "pr-20" : ""} ${error ? "border-red-600" : "border-slate-300"}`} />
                {secret && <button type="button" aria-controls={id} aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)} className="absolute inset-y-0 right-0 cursor-pointer px-4 text-[15px] font-bold text-slate-700 hover:text-red-600">{show ? "Hide" : "Show"}</button>}
            </div>
            {error && <p id={`${id}-error`} className="mt-1.5 text-[15px] font-medium text-red-600">{error}</p>}
            {help && !error && <p id={`${id}-help`} className="mt-1.5 text-[15px] text-slate-600">{help}</p>}
        </div>
    );
}

export default AuthField;
