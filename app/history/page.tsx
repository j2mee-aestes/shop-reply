"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { TopNav } from "@/components/TopNav";

type Reply = {
  id: string;
  customer_message: string;
  generated_reply: string;
  detected_intent: string;
  created_at: string;
};

export default function HistoryPage() {
  const router = useRouter();
  const [replies, setReplies] = useState<Reply[]>([]);
  const [status, setStatus] = useState("");

  useEffect(() => {
    fetch("/api/replies")
      .then((res) => {
        if (res.status === 401) router.push("/login");
        return res.json();
      })
      .then((json) => setReplies(json.data?.replies || []))
      .catch(() => setStatus("기록을 불러오지 못했습니다."));
  }, [router]);

  async function copy(text: string) {
    await navigator.clipboard.writeText(text);
    setStatus("답변을 복사했습니다.");
  }

  return (
    <>
      <TopNav />
      <main className="mx-auto max-w-5xl px-5 py-8">
        <h1 className="text-3xl font-bold">최근 답변 기록</h1>
        <p className="mt-2 text-ink/65">최근 생성한 답변을 다시 확인하고 복사할 수 있습니다.</p>
        {status ? <p className="mt-4 rounded-md bg-mint px-3 py-2 text-sm text-moss">{status}</p> : null}
        <div className="mt-6 grid gap-4">
          {replies.length === 0 ? (
            <div className="rounded-lg border border-ink/10 bg-white p-6 text-ink/65">아직 생성 기록이 없습니다.</div>
          ) : (
            replies.map((reply) => (
              <article key={reply.id} className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-moss">{reply.detected_intent}</p>
                  <time className="text-sm text-ink/55">{new Date(reply.created_at).toLocaleString("ko-KR")}</time>
                </div>
                <p className="mt-3 rounded-md bg-mint p-3 text-sm">{reply.customer_message}</p>
                <p className="mt-3 leading-8">{reply.generated_reply}</p>
                <button onClick={() => copy(reply.generated_reply)} className="mt-4 rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white">
                  복사
                </button>
              </article>
            ))
          )}
        </div>
      </main>
    </>
  );
}
