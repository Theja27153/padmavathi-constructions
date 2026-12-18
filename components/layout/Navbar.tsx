import Link from "next/link";
import Image from "next/image";

const links = [
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/careers", label: "Careers" },
  { href: "/contact", label: "Contact" },
];

export const Navbar = () => (
  <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/90 backdrop-blur">
    <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:py-4">
      <Link href="/" className="flex min-w-0 items-center gap-2 sm:gap-3">
        <Image src="/logo.png" alt="" width={64} height={64} sizes="(max-width: 640px) 40px, 64px" className="h-10 w-10 shrink-0 sm:h-16 sm:w-16" />
        <div>
          <p className="font-michroma text-xs leading-tight text-[var(--color-burgundy)] sm:text-base xl:text-lg">PADMAVATHI CONSTRUCTIONS</p>
        </div>
      </Link>
      <nav aria-label="Primary navigation" className="hidden items-center gap-5 text-sm font-medium text-slate-600 lg:flex xl:gap-8">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="hover:text-[var(--color-burgundy)]">
            {link.label}
          </Link>
        ))}
      </nav>
      <Link href="/login" className="shrink-0 rounded-full bg-[var(--color-burgundy)] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#7d0f0e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-burgundy)] sm:px-5 sm:py-2.5 sm:text-sm">
        Worker Login
      </Link>
    </div>
    <nav aria-label="Primary navigation" className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-slate-100 px-4 py-2 text-sm font-medium text-slate-600 lg:hidden">
      {links.map((link) => (
        <Link key={link.href} href={link.href} className="py-1 hover:text-[var(--color-burgundy)]">
          {link.label}
        </Link>
      ))}
    </nav>
  </header>
);
