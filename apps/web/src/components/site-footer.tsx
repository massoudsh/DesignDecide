import Link from "next/link";
import { AUDIENCES } from "@/lib/samples";

export function SiteFooter() {
  return (
    <footer className="no-print mt-20 border-t border-ink/10 bg-ink text-plaster-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr_1fr] lg:px-10">
        <div>
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-tile-600 text-base font-black text-white">
              ط
            </span>
            <p className="text-lg font-black">طرح‌یار</p>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-8 text-plaster-300/80">
            کوپایلوت تصمیم طراحی داخلی برای بازار ایران؛ از عکس و ابعاد فضا تا سه مسیر
            قیمت‌گذاری‌شده، نقشهٔ شماتیک و فهرست خرید قابل استعلام.
          </p>
          <p className="mt-4 text-xs leading-6 text-plaster-300/55">
            کاتالوگ و نام تأمین‌کنندگان این نسخه نمونه است و قیمت‌ها جای استعلام واقعی را
            نمی‌گیرد.
          </p>
        </div>

        <div>
          <p className="text-xs font-extrabold text-saffron-200">برای چه کسانی</p>
          <ul className="mt-4 space-y-3 text-sm">
            {(Object.keys(AUDIENCES) as Array<keyof typeof AUDIENCES>).map((key) => (
              <li key={key}>
                <Link
                  href={AUDIENCES[key].href}
                  className="text-plaster-100/85 transition hover:text-white"
                >
                  {AUDIENCES[key].label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-xs font-extrabold text-saffron-200">نمونه‌ها و محصول</p>
          <ul className="mt-4 space-y-3 text-sm">
            <li>
              <Link href="/samples" className="text-plaster-100/85 transition hover:text-white">
                ده نمونهٔ خروجی تصمیم
              </Link>
            </li>
            <li>
              <Link href="/#how" className="text-plaster-100/85 transition hover:text-white">
                مسیر تصمیم‌گیری
              </Link>
            </li>
            <li>
              <Link href="/#new" className="text-plaster-100/85 transition hover:text-white">
                ساخت طراحی برای فضای من
              </Link>
            </li>
            <li>
              <Link
                href="/samples/living-room-tehran"
                className="text-plaster-100/85 transition hover:text-white"
              >
                نمونهٔ برگهٔ تصمیم
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 px-5 py-5 text-center text-xs text-plaster-300/55 lg:px-10">
        طرح‌یار — نسخهٔ آزمایشی · فونت وزیرمتن · ارقام و تاریخ فارسی
      </div>
    </footer>
  );
}
