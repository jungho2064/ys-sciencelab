import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Science Lab 4K | 2022 개정 초등 과학 3D 가상 실험실",
  description:
    "2022 개정 초등 3~6학년 과학과 전 단원(32단원)을 4K 3D 실감형 시뮬레이션과 실시간 전자칠판 대시보드로 탐구하는 스마트 과학 실험실",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full flex flex-col text-slate-100">
        {children}
      </body>
    </html>
  );
}
