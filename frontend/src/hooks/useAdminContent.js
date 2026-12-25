import { useEffect, useSyncExternalStore } from "react";
import { apiFetch } from "../services/apiClient";

/* Everything the admin panel controls is read here, once per visit, and shared by
   all pages and menus. The last copy stays in the browser, so a returning visitor
   sees the right content at once, even while the server is waking up. */
const PREFIX = "stemsage_content_";
const store = {};
const listeners = new Set();

const saved = (type) => {
    try {
        const rows = JSON.parse(localStorage.getItem(PREFIX + type));
        return Array.isArray(rows) ? rows : null;
    } catch { return null; }
};
const entry = (type) => (store[type] ??= { rows: saved(type), asked: false });

function load(type) {
    const e = entry(type);
    if (e.asked) return;
    e.asked = true;
    apiFetch(`/${type}`).then(({ managed, data }) => {
        // "managed" means the website content has been copied into the database
        if (!managed || !Array.isArray(data)) return;
        e.rows = data;
        try { localStorage.setItem(PREFIX + type, JSON.stringify(data)); } catch { /* private window or full */ }
        listeners.forEach((fn) => fn());
    }).catch(() => { e.asked = false; });
}

const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

/* The visible items of one admin section in their order, or null when they are not
   known yet. Then the page shows its built-in copy from src/data. */
export function useAdminContent(type) {
    useEffect(() => load(type), [type]);
    return useSyncExternalStore(subscribe, () => entry(type).rows);
}
