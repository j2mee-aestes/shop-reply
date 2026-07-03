"use client";

import { useEffect, useState } from "react";
import { TopNav } from "@/components/TopNav";

type PublicData = {
  shop: any;
  services: any[];
  booking_rule: any;
  schedule_slots: any[];
};

export default function BookingPage() {
  const [data, setData] = useState<PublicData | null>(null);
  const [selected, setSelected] = useState<any>(null);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [plan, setPlan] = useState("");
  const [deposit, setDeposit] = useState("kakao");
  const [status, setStatus] = useState("");

  useEffect(() => {
    fetch("/api/public/shop")
      .then((res) => res.json())
      .then((json) => setData(json.data));
  }, []);

  async function requestBooking() {
    if (!data?.shop || !selected) return;
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        shop_id: data.shop.id,
        schedule_slot_id: selected.id,
        customer_name: name,
        customer_contact: contact,
        requested_plan: plan,
        deposit_method: deposit
      })
    });
    const json = await res.json();
    setStatus(res.ok ? "예약 요청이 접수됐습니다. 아래 예약금 정보를 확인해주세요." : json.error?.message || "예약 요청 실패");
  }

  if (!data?.shop) {
    return (
      <>
        <TopNav />
        <main className="mx-auto max-w-4xl px-5 py-10">
          <div className="glass-panel p-6">등록된 업장 정보가 없습니다. 먼저 업장 설정을 저장해주세요.</div>
        </main>
      </>
    );
  }

  const availableSlots = data.schedule_slots.filter((slot) => slot.status === "available");

  return (
    <>
      <TopNav />
      <main className="mx-auto max-w-6xl px-5 py-8">
        <section className="glass-panel animate-rise overflow-hidden">
          <div className="h-56 bg-ink/10">
            {data.shop.shop_image_url ? <img src={data.shop.shop_image_url} alt={data.shop.name} className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-ink/45">업소 사진</div>}
          </div>
          <div className="flex flex-wrap items-end gap-4 p-5">
            <div className="grid h-20 w-20 place-items-center overflow-hidden rounded-3xl bg-white shadow-soft">
              {data.shop.brand_logo_url ? <img src={data.shop.brand_logo_url} alt="brand logo" className="h-full w-full object-cover" /> : <span className="text-2xl font-bold">{data.shop.name.slice(0, 1)}</span>}
            </div>
            <div>
              <h1 className="text-3xl font-semibold">{data.shop.name}</h1>
              <p className="mt-1 text-ink/60">{data.shop.address_note}</p>
            </div>
          </div>
        </section>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_0.9fr]">
          <section className="glass-panel p-5">
            <h2 className="text-xl font-semibold">예약 캘린더</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {data.schedule_slots.map((slot) => (
                <button
                  key={slot.id}
                  disabled={slot.status !== "available"}
                  onClick={() => setSelected(slot)}
                  className={`rounded-2xl border p-4 text-left transition ${selected?.id === slot.id ? "border-coral bg-white" : "border-black/10 bg-white/60"} ${slot.status === "available" ? "hover:-translate-y-0.5" : "opacity-50"}`}
                >
                  <p className="font-semibold">{slot.date} {slot.time}</p>
                  <p className="mt-1 text-sm text-ink/55">{slot.status === "available" ? "예약 가능" : slot.status === "closed" ? "휴무" : "예약 완료"} · {slot.note}</p>
                </button>
              ))}
              {availableSlots.length === 0 ? <p className="text-ink/60">예약 가능한 시간이 없습니다.</p> : null}
            </div>
          </section>

          <section className="glass-panel p-5">
            <h2 className="text-xl font-semibold">예약금 전송</h2>
            <div className="mt-4 grid gap-3">
              <select className="mac-input" value={plan} onChange={(e) => setPlan(e.target.value)}>
                <option value="">플랜 선택</option>
                {data.services.map((service) => (
                  <option key={service.id} value={service.name}>{service.name} · {service.price_text}</option>
                ))}
              </select>
              <input className="mac-input" placeholder="예약자 이름" value={name} onChange={(e) => setName(e.target.value)} />
              <input className="mac-input" placeholder="연락처 또는 카카오톡 ID" value={contact} onChange={(e) => setContact(e.target.value)} />
              <select className="mac-input" value={deposit} onChange={(e) => setDeposit(e.target.value)}>
                <option value="kakao">카카오페이</option>
                <option value="naver">네이버페이</option>
                <option value="toss">토스</option>
                <option value="bank">계좌이체</option>
              </select>
              <button disabled={!selected} onClick={requestBooking} className="rounded-xl bg-ink px-5 py-3 font-semibold text-white disabled:opacity-50">
                예약 요청하기
              </button>
              {status ? <p className="rounded-xl bg-white/70 p-3 text-sm text-ink/70">{status}</p> : null}
              <div className="rounded-2xl bg-white/70 p-4 text-sm leading-7">
                <p className="font-semibold">예약금 안내: {data.booking_rule?.deposit_policy}</p>
                {deposit === "kakao" && data.shop.kakao_pay_url ? <a className="text-coral underline" href={data.shop.kakao_pay_url} target="_blank">카카오페이 열기</a> : null}
                {deposit === "naver" && data.shop.naver_pay_url ? <a className="text-coral underline" href={data.shop.naver_pay_url} target="_blank">네이버페이 열기</a> : null}
                {deposit === "toss" && data.shop.toss_pay_url ? <a className="text-coral underline" href={data.shop.toss_pay_url} target="_blank">토스 열기</a> : null}
                {deposit === "bank" || (!data.shop.kakao_pay_url && !data.shop.naver_pay_url && !data.shop.toss_pay_url) ? <p>{data.shop.bank_account || "업장에 계좌 정보를 문의해주세요."}</p> : null}
              </div>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
