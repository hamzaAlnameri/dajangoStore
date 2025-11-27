import "./globals.css";

export const metadata = {
  title: "لوحة التحكم - المتجر الإلكتروني",
  description: "لوحة إدارة متجر إلكتروني احترافية",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="bg-gray-100">{children}</body>
    </html>
  );
}

