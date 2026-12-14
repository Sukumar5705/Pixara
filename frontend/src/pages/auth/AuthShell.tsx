import React from "react";
import { Link } from "react-router-dom";
import { Logo } from "../../components/brand/Logo";
import ContactSheet from "./ContactSheet";

interface AuthShellProps {
  children: React.ReactNode;
}

const steps = [
  { title: "Upload", body: "Drop in JPEG, PNG, WebP or HEIC files straight from the shoot." },
  { title: "Curate", body: "Review the grid with your team and mark the frames to deliver." },
  { title: "Publish", body: "Share one private link. Your client opens it with a 6-digit PIN." },
];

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

    <aside className="wash relative hidden flex-col overflow-hidden border-l border-line lg:flex"><div className="grid-bg pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative flex h-14 items-center justify-between border-b border-line px-10">
        <span className="label">Workflow</span>
        <span className="meta">04 STEPS</span>
      </div>

      <div className="relative flex flex-1 items-center px-10 py-6">
        <ContactSheet />
      </div>

      <div className="relative border-t border-line bg-canvas/70 px-10 py-6">
        <p className="max-w-[640px] font-display text-[24px] font-bold leading-tight tracking-tight">
          From the shoot to your client, in one private link.
        </p>
        <ol className="mt-5 grid max-w-[640px] gap-4 xl:grid-cols-3">
          {steps.map((step, i) => (
            <li key={step.title} className="border-t-2 border-ink pt-3">
              <span className="font-mono text-[11px] text-primary">{String(i + 1).padStart(2, "0")}</span>
              <p className="mt-0.5 text-[14px] font-semibold">{step.title}</p>
              <p className="mt-1 text-[12px] leading-relaxed text-ink-secondary">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </aside>
  </div>
);

export default AuthShell;