import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "طرح‌یار — کوپایلوت تصمیم طراحی داخلی",
  description:
    "طرح‌یار برای بازار ایران: از عکس و ابعاد فضا تا سه مسیر قیمت‌گذاری‌شده، نقشهٔ شماتیک، جایگزین هم‌دسته و فهرست خرید قابل استعلام.",
  applicationName: "طرح‌یار",
  keywords: ["طراحی داخلی", "معماری", "بازسازی", "قیمت‌گذاری", "بازار ایران"],
};

export const viewport: Viewport = {
  themeColor: "#15554f",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
