import Image from "next/image";
import Link from "next/link";

const quickLinks = [
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Careers", href: "/careers" },
  { label: "Contact", href: "/contact" },
  { label: "Worker Login", href: "/login" },
];

export const Footer = () => (
  <footer className="mt-24 border-t border-slate-200 bg-slate-50">
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-[2fr,1fr,1fr]">
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Image src="/logo.png" alt="Padmavathi logo" width={64} height={64} />
          <div>
            <p className="font-michroma text-xl text-[var(--color-burgundy)]">PADMAVATHI CONSTRUCTIONS</p>
          </div>
        </div>
        <p className="text-sm text-slate-600">
          Building, managing, and scaling multi-sector businesses with trust and technology since
          2018.
        </p>
        <p className="text-xs text-slate-500">
          Portfolio demo · Karimnagar, Telangana
        </p>
      </div>
      <div>
        <h4 className="font-semibold text-slate-900">Navigate</h4>
        <div className="mt-4 space-y-2 text-sm text-slate-600">
          {quickLinks.map((item) => (
            <Link key={item.label} href={item.href} className="block hover:text-[var(--color-burgundy)]">
              {item.label}
            </Link>
          ))}
        </div>
      </div>
      <div>
        <h4 className="font-semibold text-slate-900">Try the portal</h4>
        <p className="mt-3 text-sm text-slate-600">Explore sample invoices and profile editing in a temporary demo workspace.</p>
        <Link href="/login" className="mt-4 inline-block font-semibold text-[var(--color-burgundy)]">Open demo portal →</Link>
      </div>
    </div>
    <div className="border-t border-white/60 bg-white py-4 text-center text-xs text-slate-500">
      © {new Date().getFullYear()} Padmavathi Constructions. All rights reserved.
    </div>
  </footer>
);
