import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AlHook Lab - AI 爆款 Hook 生成器",
  description:
    "输入主题，选择平台和内容类型，AI 一次生成 10 个不同风格的爆款开头 Hook。支持小红书、抖音、B站、YouTube、X。",
  keywords: ["AI文案", "Hook生成", "爆款标题", "内容创作", "AlHook Lab"],
  openGraph: {
    title: "AlHook Lab - AI 爆款 Hook 生成器",
    description: "输入主题，AI 一次生成 10 个不同风格的爆款开头 Hook",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className={inter.variable}>
      <body className="min-h-screen flex flex-col antialiased">{children}</body>
    </html>
  );
}
