"use client";

import { useState } from "react";

export function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setStatus("저장 중...");
    const res = await fetch("/api/waitlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, business_type: "nail", message })
    });
    setStatus(res.ok ? "신청이 저장됐습니다. 베타 안내를 드릴게요." : "이메일을 확인해주세요.");
  }

  return (
    <form onSubmit={submit} className="grid gap-3 rounded-lg border border-ink/10 bg-white p-4 shadow-soft">
      <input
        className="focus-ring rounded-md border border-ink/15 px-3 py-3"
        placeholder="이메일"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <textarea
        className="focus-ring min-h-20 rounded-md border border-ink/15 px-3 py-3"
        placeholder="자주 받는 문의를 적어주세요"
        value={message}
        onChange={(event) => setMessage(event.target.value)}
      />
      <button className="rounded-md bg-coral px-4 py-3 font-semibold text-white" type="submit">
        베타 신청하기
      </button>
      {status ? <p className="text-sm text-moss">{status}</p> : null}
    </form>
  );
}
