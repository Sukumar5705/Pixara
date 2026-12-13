import React from "react";
import { Link } from "react-router-dom";
import { Logo } from "../../components/brand/Logo";
import ContactSheet from "./ContactSheet";

interface AuthShellProps {
  children: React.ReactNode;
}

/**
 * Shared frame for sign-in and sign-up.
 * Left: the form, directly on the page. Right: a contact sheet on ink.
 */
const AuthShell: React.FC<AuthShellProps> = ({ children }) => (
  <div className="grid min-h-screen w-full bg-paper lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]">
    <main className="flex min-h-screen flex-col px-6 py-8 sm:px-12 lg:px-16 xl:px-24">
      <header>
        <Link to="/" aria-label="Pixara home" className="inline-flex">
          <Logo />
        </Link>
      </header>

      <div className="flex flex-1 items-center py-12">
        <div className="w-full max-w-[380px]">{children}</div>
      </div>

      <footer className="text-[12.5px] text-muted">© {new Date().getFullYear()} Pixara</footer>
    </main>

    <aside className="relative hidden flex-col justify-between overflow-hidden bg-ink px-12 py-14 text-[#F4F2F0] lg:flex xl:px-16">
      <div className="flex flex-1 items-center">
        <ContactSheet />
      </div>

      <div className="max-w-[520px]">
        <p className="font-display text-[34px] font-normal leading-[1.12] xl:text-[40px]">
          From the shoot to the client, in one private link.
        </p>
        <p className="mt-4 max-w-[440px] text-[15px] leading-relaxed text-white/60">
          Upload the day, mark the keepers, and publish a PIN-protected gallery your client opens on any device.
        </p>
      </div>
    </aside>
  </div>
);

export default AuthShell;
