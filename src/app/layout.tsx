import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ô Chữ Lịch Sử – Kháng Chiến Toàn Dân",
  description:
    "Game ô chữ ôn tập lịch sử Việt Nam giai đoạn 1946–1950 dành cho lớp học và thuyết trình.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700;800;900&family=Montserrat:wght@700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
