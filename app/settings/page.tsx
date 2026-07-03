"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { TopNav } from "@/components/TopNav";

const SAMPLE = {
  shop: {
    name: "오로라네일",
    business_type: "nail",
    address_note: "강남역 3번 출구 도보 5분",
    hours_note: "평일 11:00-20:00, 토요일 11:00-18:00",
    closed_days_note: "일요일 휴무",
    parking_note: "건물 뒤 유료 주차 가능",
    default_tone: "friendly",
    shop_image_url: "",
    brand_logo_url: "",
    kakao_pay_url: "https://qr.kakaopay.com/example",
    naver_pay_url: "",
    toss_pay_url: "",
    bank_account: "국민 000000-00-000000 홍길동"
  },
  services: [
    { name: "베이직 젤 플랜", price_text: "40,000원부터", duration_text: "60분", description: "기본 케어 포함" },
    { name: "아트 젤 플랜", price_text: "65,000원부터", duration_text: "90분", description: "디자인에 따라 변동" }
  ],
  booking_rule: {
    deposit_policy: "예약금 10,000원",
    cancellation_policy: "전날 18시 이후 취소 시 예약금 환불이 어렵습니다.",
    change_policy: "예약 변경은 하루 전까지 가능합니다.",
    no_show_policy: "노쇼 시 추후 예약이 제한될 수 있습니다.",
    same_day_policy: "당일 예약은 예약표 확인 후 가능합니다.",
    late_policy: "10분 이상 지각 시 시술 시간이 줄어들 수 있습니다.",
    custom_rules: ["손상도에 따라 시술 시간이 달라질 수 있습니다."]
  },
  schedule_slots: [
    { date: "2026-07-04", time: "11:00", status: "available", note: "예약 가능" },
    { date: "2026-07-04", time: "14:00", status: "booked", note: "기존 예약" },
    { date: "2026-07-05", time: "휴무", status: "closed", note: "정기 휴무" }
  ]
};

export default function SettingsPage() {
  const router = useRouter();
  const [form, setForm] = useState(SAMPLE);
  const [status, setStatus] = useState("");

  useEffect(() => {
    fetch("/api/shop")
      .then((res) => {
        if (res.status === 401) router.push("/login");
        return res.json();
      })
      .then((json) => {
        if (json?.data?.shop) {
          setForm({
            shop: { ...SAMPLE.shop, ...json.data.shop },
            services: json.data.services.length ? json.data.services : SAMPLE.services,
            booking_rule: { ...SAMPLE.booking_rule, ...(json.data.booking_rule || {}) },
            schedule_slots: json.data.schedule_slots?.length ? json.data.schedule_slots : SAMPLE.schedule_slots
          });
        }
      });
  }, [router]);

  const update = (group: "shop" | "booking_rule", field: string, value: string) => {
    setForm((current) => ({ ...current, [group]: { ...current[group], [field]: value } }));
  };

  const updateList = (key: "services" | "schedule_slots", index: number, field: string, value: string) => {
    setForm((current) => ({
      ...current,
      [key]: current[key].map((item, i) => (i === index ? { ...item, [field]: value } : item))
    }));
  };

  async function save() {
    setStatus("저장 중...");
    const res = await fetch("/api/shop", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    const json = await res.json();
    setStatus(res.ok ? "설정이 저장됐습니다." : json.error?.message || "저장하지 못했습니다.");
  }

  return (
    <>
      <TopNav />
      <main className="mx-auto max-w-6xl px-5 py-8">
        <div className="glass-panel animate-rise flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <h1 className="text-3xl font-semibold">업장 설정</h1>
            <p className="mt-2 text-sm text-ink/60">브랜드, 플랜, 예약 규칙, 캘린더, 예약금 정보를 관리합니다.</p>
          </div>
          <button onClick={() => setForm(SAMPLE)} className="mac-button">
            샘플 데이터 채우기
          </button>
        </div>

        <section className="glass-panel mt-5 grid gap-4 p-5">
          <h2 className="text-lg font-semibold">브랜드 정보</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {[
              ["name", "샵 이름"],
              ["shop_image_url", "업소 사진 URL"],
              ["brand_logo_url", "브랜드 로고 URL"],
              ["address_note", "위치 안내"],
              ["hours_note", "영업시간"],
              ["closed_days_note", "휴무일"],
              ["parking_note", "주차 안내"]
            ].map(([field, label]) => (
              <label key={field} className="mac-label">
                {label}
                <input className="mac-input" value={(form.shop as any)[field]} onChange={(e) => update("shop", field, e.target.value)} />
              </label>
            ))}
            <label className="mac-label">
              답변 톤
              <select className="mac-input" value={form.shop.default_tone} onChange={(e) => update("shop", "default_tone", e.target.value)}>
                <option value="friendly">친절하게</option>
                <option value="short">짧게</option>
                <option value="polite">정중하게</option>
              </select>
            </label>
          </div>
        </section>

        <section className="glass-panel mt-5 grid gap-4 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">플랜</h2>
            <button onClick={() => setForm((c) => ({ ...c, services: [...c.services, { name: "", price_text: "", duration_text: "", description: "" }] }))} className="mac-button">
              플랜 추가
            </button>
          </div>
          {form.services.map((service, index) => (
            <div key={index} className="grid gap-3 rounded-2xl border border-black/10 bg-white/55 p-3 md:grid-cols-4">
              {[
                ["name", "플랜명"],
                ["price_text", "가격"],
                ["duration_text", "소요 시간"],
                ["description", "설명"]
              ].map(([field, label]) => (
                <input key={field} className="mac-input" placeholder={label} value={(service as any)[field]} onChange={(e) => updateList("services", index, field, e.target.value)} />
              ))}
            </div>
          ))}
        </section>

        <section className="glass-panel mt-5 grid gap-4 p-5">
          <h2 className="text-lg font-semibold">예약 규칙</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {[
              ["deposit_policy", "예약금"],
              ["cancellation_policy", "취소 정책"],
              ["change_policy", "변경 정책"],
              ["no_show_policy", "노쇼 정책"],
              ["same_day_policy", "당일 예약"],
              ["late_policy", "지각 정책"]
            ].map(([field, label]) => (
              <label key={field} className="mac-label">
                {label}
                <textarea className="mac-input min-h-20" value={(form.booking_rule as any)[field]} onChange={(e) => update("booking_rule", field, e.target.value)} />
              </label>
            ))}
          </div>
          <div className="grid gap-2">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">추가 규칙</h3>
              <button onClick={() => setForm((c) => ({ ...c, booking_rule: { ...c.booking_rule, custom_rules: [...c.booking_rule.custom_rules, ""] } }))} className="mac-button">
                규칙 추가
              </button>
            </div>
            {form.booking_rule.custom_rules.map((rule, index) => (
              <input key={index} className="mac-input" value={rule} onChange={(e) => setForm((c) => ({ ...c, booking_rule: { ...c.booking_rule, custom_rules: c.booking_rule.custom_rules.map((r, i) => (i === index ? e.target.value : r)) } }))} />
            ))}
          </div>
        </section>

        <section className="glass-panel mt-5 grid gap-4 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">예약 캘린더</h2>
            <button onClick={() => setForm((c) => ({ ...c, schedule_slots: [...c.schedule_slots, { date: "", time: "", status: "available", note: "" }] }))} className="mac-button">
              시간대 추가
            </button>
          </div>
          {form.schedule_slots.map((slot, index) => (
            <div key={index} className="grid gap-3 rounded-2xl border border-black/10 bg-white/55 p-3 md:grid-cols-4">
              <input className="mac-input" type="date" value={slot.date} onChange={(e) => updateList("schedule_slots", index, "date", e.target.value)} />
              <input className="mac-input" placeholder="11:00 또는 휴무" value={slot.time} onChange={(e) => updateList("schedule_slots", index, "time", e.target.value)} />
              <select className="mac-input" value={slot.status} onChange={(e) => updateList("schedule_slots", index, "status", e.target.value)}>
                <option value="available">예약 가능</option>
                <option value="booked">예약 완료</option>
                <option value="closed">휴무</option>
              </select>
              <input className="mac-input" placeholder="메모" value={slot.note} onChange={(e) => updateList("schedule_slots", index, "note", e.target.value)} />
            </div>
          ))}
        </section>

        <section className="glass-panel mt-5 grid gap-4 p-5">
          <h2 className="text-lg font-semibold">예약금 전송 정보</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {[
              ["kakao_pay_url", "카카오페이 링크"],
              ["naver_pay_url", "네이버페이 링크"],
              ["toss_pay_url", "토스 링크"],
              ["bank_account", "계좌 정보"]
            ].map(([field, label]) => (
              <label key={field} className="mac-label">
                {label}
                <input className="mac-input" value={(form.shop as any)[field]} onChange={(e) => update("shop", field, e.target.value)} />
              </label>
            ))}
          </div>
        </section>

        <div className="sticky bottom-4 mt-6 flex items-center gap-3 rounded-2xl border border-black/10 bg-white/80 p-3 shadow-soft backdrop-blur">
          <button onClick={save} className="rounded-xl bg-ink px-5 py-3 font-semibold text-white">
            저장하기
          </button>
          <button onClick={() => router.push("/booking")} className="mac-button">
            예약 화면 보기
          </button>
          {status ? <p className="text-sm text-ink/65">{status}</p> : null}
        </div>
      </main>
    </>
  );
}
