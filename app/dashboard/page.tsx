"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { TopNav } from "@/components/TopNav";

export default function DashboardPage() {
  const router = useRouter();
  const [message, setMessage] = useState("오늘 6시 가능해요? 가격은 얼마예요?");
  const [tone, setTone] = useState("friendly");
  const [reply, setReply] = useState("");
  const [usage, setUsage] = useState<{ used: number; limit: number } | null>(null);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    Promise.all([fetch("/api/usage"), fetch("/api/shop")])
      .then(async ([usageRes, shopRes]) => {
        if (usageRes.status === 401) router.push("/login");
        const usageJson = await usageRes.json();
        const shopJson = await shopRes.json();
        if (usageJson?.data) setUsage({ used: usageJson.data.used, limit: usageJson.data.limit });
        if (shopJson?.data?.shop?.default_tone) setTone(shopJson.data.shop.default_tone);
      })
      .catch(() => undefined);
  }, [router]);

  async function generate() {
    setLoading(true);
    setStatus("");
    const currentMessage = message;
    const res = await fetch("/api/replies/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customer_message: currentMessage, tone, extra_note: "" })
    });
    const json = await res.json();
    setLoading(false);
    if (!res.ok) {
      setStatus(json.error?.message || "답변을 생성하지 못했습니다.");
      return;
    }
    setReply(json.data.generated_reply);
    setMessage("");
    setUsage(json.data.usage);
  }

  async function copy() {
    await navigator.clipboard.writeText(reply);
    setStatus("답변을 복사했습니다.");
  }

  return (
    <>
      <TopNav />
      <main className="mx-auto grid max-w-6xl gap-6 px-5 py-8 lg:grid-cols-[0.95fr_1.05fr]">
        <section className="glass-panel animate-rise p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-3xl font-semibold">질문</h1>
              <p className="mt-2 text-sm text-ink/60">고객 문의를 붙여넣으면 설정된 답변 톤으로 답변을 만듭니다.</p>
            </div>
            {usage ? <span className="rounded-full bg-white/70 px-3 py-2 text-sm font-semibold text-ink/60">{usage.used}/{usage.limit}</span> : null}
          </div>
          <div className="mt-5 grid gap-4">
            <label className="mac-label">
              고객 문의
              <textarea className="mac-input min-h-44" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="고객 문의를 붙여넣으세요" />
            </label>
            <p className="text-sm text-ink/55">답변 톤은 업장 설정에서 변경합니다.</p>
            <button disabled={loading || message.trim().length < 2} onClick={generate} className="rounded-xl bg-ink px-5 py-3 font-semibold text-white transition hover:-translate-y-0.5 disabled:opacity-50">
              {loading ? "답변 작성 중..." : "질문 보내기"}
            </button>
            {status ? <p className="rounded-xl bg-white/70 px-3 py-2 text-sm text-ink/65">{status}</p> : null}
          </div>
        </section>

        <section className="glass-panel animate-rise p-5 [animation-delay:120ms]">
          <h2 className="text-xl font-semibold">답변</h2>
          <div className="mt-4 min-h-80 rounded-2xl border border-black/10 bg-white/65 p-4 leading-8">
            {reply || "아직 답변이 없습니다. 업장 설정을 저장한 뒤 고객 문의를 입력해보세요."}
          </div>
          <div className="mt-4 flex gap-3">
            <button disabled={!reply} onClick={copy} className="rounded-xl bg-coral px-5 py-3 font-semibold text-white transition hover:-translate-y-0.5 disabled:opacity-50">
              답변 복사
            </button>
            <button onClick={() => router.push("/history")} className="mac-button">
              최근 기록 보기
            </button>
          </div>
        </section>
      </main>
    </>
  );
}
