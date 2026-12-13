import React from "react";
import { Link } from "react-router-dom";
import { Logo } from "../../components/brand/Logo";
import ContactSheet from "./ContactSheet";

interface AuthShellProps {
  children: React.ReactNode;
}

const steps = ["Upload", "Curate", "Publish"];

/** Shared frame for sign-in and sign-up: form on white, photo index on the grid surface. */
const AuthShell: React.FC<AuthShellProps> = ({ children }) => (
  <div className="grid min-h-screen w-full bg-canvas lg:grid-cols-2">
    <main className="flex min-h-screen flex-col">
      <header className="flex h-14 items-center border-b border-line px-6 sm:px-12 lg:px-16">
        <Link to="/" aria-label="Pixara home" className="inline-flex">
          <Logo />
        </Link>
      </header>

      <div className="flex flex-1 items-center px-6 py-12 sm:px-12 lg:px-16">
        <div className="w-full max-w-[360px]">{children}</div>
      </div>

      <footer className="border-t border-line px-6 py-4 font-mono text-[11px] text-ink-muted sm:px-12 lg:px-16">
        © {new Date().getFullYear()} PIXARA
      </footer>
    </main>

    <aside className="hidden flex-col border-l border-line bg-surface lg:flex">
      <div className="flex h-14 items-center justify-between border-b border-line px-10">
        <span className="label">Photo index</span>
        <span className="meta">06 FRAMES</span>
      </div>

      <div className="flex flex-1 items-center px-10 py-10">
        <ContactSheet />
      </div>

      <div className="border-t border-line px-10 py-8">
        <p className="max-w-[460px] font-display text-[24px] font-bold leading-tight tracking-tight">
          From the shoot to your client, in one private link.
        </p>
        <ol className="mt-5 grid max-w-[460px] grid-cols-3 divide-x divide-line border border-line bg-canvas">
          {steps.map((step, i) => (
            <li key={step} className="px-3 py-2.5">
              <span className="label block">{String(i + 1).padStart(2, "0")}</span>
              <span className="text-[13px] font-medium">{step}</span>
            </li>
          ))}
        </ol>
      </div>
    </aside>
  </div>
);

export default AuthShell;
