"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export function TopNav() {
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <header className="border-b border-ink/10 bg-cream/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Link href="/dashboard" className="text-lg font-bold text-ink">
          답장비서
        </Link>
        <nav className="flex items-center gap-2 text-sm">
          <Link className="rounded-md px-3 py-2 hover:bg-mint" href="/dashboard">
            질문
          </Link>
          <Link className="rounded-md px-3 py-2 hover:bg-mint" href="/booking">
            예약 캘린더
          </Link>
          <Link className="rounded-md px-3 py-2 hover:bg-mint" href="/settings">
            업장 설정
          </Link>
          <Link className="rounded-md px-3 py-2 hover:bg-mint" href="/history">
            최근 기록
          </Link>
          <button onClick={logout} className="rounded-md border border-ink/15 px-3 py-2 hover:bg-white">
            로그아웃
          </button>
        </nav>
      </div>
    </header>
  );
}
