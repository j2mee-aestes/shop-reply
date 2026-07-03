"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    const endpoint = mode === "signup" ? "/api/auth/signup" : "/api/auth/login";
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error?.message || "요청을 처리하지 못했습니다.");
      return;
    }
    router.push("/settings");
    router.refresh();
  }

  return (
    <main className="mx-auto grid min-h-screen max-w-md place-items-center px-5">
      <form onSubmit={submit} className="w-full rounded-lg border border-ink/10 bg-white p-6 shadow-soft">
        <Link href="/" className="text-sm font-semibold text-moss">
          답장비서
        </Link>
        <h1 className="mt-4 text-2xl font-bold">{mode === "signup" ? "무료로 시작하기" : "로그인"}</h1>
        <div className="mt-6 grid gap-3">
          <input
            className="focus-ring rounded-md border border-ink/15 px-3 py-3"
            placeholder="이메일"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <input
            className="focus-ring rounded-md border border-ink/15 px-3 py-3"
            type="password"
            placeholder="비밀번호 8자 이상"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          {error ? <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
          <button className="rounded-md bg-ink px-4 py-3 font-semibold text-white" type="submit">
            {mode === "signup" ? "회원가입" : "로그인"}
          </button>
          <button
            type="button"
            className="text-sm text-moss"
            onClick={() => setMode(mode === "signup" ? "login" : "signup")}
          >
            {mode === "signup" ? "이미 계정이 있나요? 로그인" : "처음인가요? 회원가입"}
          </button>
        </div>
      </form>
    </main>
  );
}
