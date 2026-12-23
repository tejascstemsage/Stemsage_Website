import SectionTitle from "../common/SectionTitle";

/* Shared frame of every account page: form on the left, a session photo on the right. */
function AuthShell({ before, red, after, text, children }) {
    return (
        <main className="grid bg-white lg:min-h-[calc(100svh-73px)] lg:grid-cols-[1fr_1.1fr]">
            <div className="flex items-center px-5 py-12 sm:px-8 sm:py-16 lg:py-14 lg:pl-[max(32px,calc((100vw-1280px)/2))] lg:pr-16">
                <div className="mx-auto w-full max-w-[420px] lg:mx-0">
                    <SectionTitle as="h1" align="left" before={before} red={red} after={after} text={text} />
                    {children}
                </div>
            </div>
            <div className="relative hidden lg:block">
                <img src="/images/moments/circuit.webp" alt="Three students wire up a circuit together" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: "50% 30%" }} />
            </div>
        </main>
    );
}

export default AuthShell;
