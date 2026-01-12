"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";

const sidebarItems = [
  {
    title: "학습",
    items: [
      { name: "대시보드", href: "/dashboard", icon: "📊" },
      { name: "문제 목록", href: "/problems", icon: "📝" },
      { name: "문제 추가", href: "/problems/new", icon: "➕" },
      { name: "개념 학습", href: "/learn", icon: "📚" },
    ],
  },
  {
    title: "분석",
    items: [
      { name: "오답 노트", href: "/analysis", icon: "❌" },
      { name: "약점 분석", href: "/weakness", icon: "📈" },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-14 z-40 h-[calc(100vh-3.5rem)] w-64 border-r border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950">
      <div className="flex h-full flex-col overflow-y-auto py-4">
        {sidebarItems.map((section) => (
          <div key={section.title} className="px-3 py-2">
            <h3 className="mb-2 px-4 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              {section.title}
            </h3>
            <nav className="space-y-1">
              {section.items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                    pathname === item.href ||
                      pathname.startsWith(item.href + "/")
                      ? "bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-gray-100"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100"
                  )}
                >
                  <span className="mr-3">{item.icon}</span>
                  {item.name}
                </Link>
              ))}
            </nav>
          </div>
        ))}

        <div className="mt-auto border-t border-gray-200 p-4 dark:border-gray-800">
          <div className="rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 p-4 text-white">
            <p className="text-sm font-medium">오늘의 목표</p>
            <p className="mt-1 text-xs opacity-90">문제 3개 풀기</p>
            <div className="mt-2 h-2 rounded-full bg-white/20">
              <div className="h-full w-1/3 rounded-full bg-white" />
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
