import { useState } from "react";

export const DEMO_LINK = "/contact";

export function useReducedMotion() {
    const [reduced] = useState(
        () =>
            typeof window !== "undefined" &&
            !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    );
    return reduced;
}
