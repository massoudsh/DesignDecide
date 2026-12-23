import Link from "next/link";

const navItems = [
  { href: "/samples", label: "نمونه‌های تصمیم" },
  { href: "/samples?audience=architect", label: "معماران" },
  { href: "/samples?audience=builder", label: "مجریان" },
  { href: "/samples?audience=consumer", label: "خانواده‌ها" },
];

export function SiteHeader() {
  return (
    <header className="no-print relative z-20 border-b border-ink/10 bg-plaster-50/85 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 lg:px-10">
        <Link href="/" className="flex items-center gap-3" aria-label="طرح‌یار — صفحهٔ اصلی">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-tile-700 text-lg font-black text-plaster-50 shadow-lift">
            ط
          </span>
          <span className="leading-tight">
            <span className="block text-lg font-black text-ink">طرح‌یار</span>
            <span className="block text-[11px] font-medium text-ink/55">
              تصمیم طراحی، نه حدس
            </span>
          </span>
        </Link>

        <nav aria-label="پیوندهای اصلی" className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-3.5 py-2 text-sm font-bold text-ink/70 transition hover:bg-white hover:text-tile-700"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <Link
          href="/#new"
          className="rounded-full bg-clay-500 px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-clay-600"
        >
          ساخت طراحی
        </Link>
      </div>
    </header>
  );
}
