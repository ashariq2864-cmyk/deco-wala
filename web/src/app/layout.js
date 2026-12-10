import "./globals.css";

export const metadata = {
  title: "Deco Wala | Book Local Event Decorators",
  description: "Book trusted local decorators for birthdays, weddings, Haldi, and corporate events.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 antialiased">{children}</body>
    </html>
  );
}