export const LINK = "whitespace-nowrap font-bold text-slate-900 underline decoration-red-600 decoration-2 underline-offset-4 hover:text-red-600";
export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
/* Links in emails look like /verify-email#token=... */
export const tokenFrom = (hash) => /token=([a-f0-9]{64})/.exec(hash)?.[1] ?? null;
