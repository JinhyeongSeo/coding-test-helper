import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Header, Sidebar } from "@/components/Layout";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "코테 헬퍼 - 코딩 테스트 학습 도우미",
  description: "프로그래머스, 백준 문제를 풀고 오답 분석과 해설을 받아보세요",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gray-50 dark:bg-gray-900`}
      >
        <Header />
        <div className="flex">
          <Sidebar />
          <main className="ml-64 flex-1 min-h-[calc(100vh-3.5rem)] p-6">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
