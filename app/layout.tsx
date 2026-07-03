import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "답장비서",
  description: "1인샵 예약 문의 답변 생성 SaaS"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
