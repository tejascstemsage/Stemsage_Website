import { useState } from "react";

export const DEMO_LINK = "/#book-demo";

export function useReducedMotion() {
    const [reduced] = useState(
        () =>
            typeof window !== "undefined" &&
            !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    );
    return reduced;
}
