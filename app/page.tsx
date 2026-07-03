import Link from "next/link";
import { WaitlistForm } from "@/components/WaitlistForm";

export default function HomePage() {
  return (
    <main>
      <section className="mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-5 py-12 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <p className="mb-4 text-sm font-semibold text-coral">1인 네일샵 예약 문의 답변 생성</p>
          <h1 className="max-w-3xl text-4xl font-bold leading-tight text-ink md:text-6xl">답장비서</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-ink/75">
            고객 문의를 붙여넣으면 가격표, 예약금, 취소 규정, 주차 안내를 반영해 바로 복사할 수 있는 답변을 만듭니다.
            카카오톡, 인스타 DM, 네이버 톡톡 연동 없이 오늘 바로 써볼 수 있습니다.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/login" className="rounded-md bg-ink px-5 py-3 font-semibold text-white">
              무료로 시작하기
            </Link>
            <Link href="/booking" className="rounded-md border border-ink/15 bg-white px-5 py-3 font-semibold text-ink">
              예약 화면 보기
            </Link>
            <a href="#waitlist" className="rounded-md border border-ink/15 bg-white px-5 py-3 font-semibold text-ink">
              유료 베타 문의
            </a>
          </div>
          <div className="mt-8 grid gap-3 text-sm text-ink/70 sm:grid-cols-3">
            <div className="rounded-lg border border-ink/10 bg-white p-4">월 20회 무료 생성</div>
            <div className="rounded-lg border border-ink/10 bg-white p-4">자동 발송 없이 안전한 복붙형</div>
            <div className="rounded-lg border border-ink/10 bg-white p-4">예약 가능 시간은 확정하지 않음</div>
          </div>
        </div>
        <div className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
          <p className="text-sm font-semibold text-moss">샘플 답변</p>
          <div className="mt-4 rounded-md bg-mint p-4 text-sm leading-7 text-ink">
            고객: 오늘 6시 가능해요? 가격은 얼마예요?
          </div>
          <div className="mt-3 rounded-md border border-ink/10 p-4 leading-7">
            안녕하세요 :) 오늘 6시 가능 여부는 예약표 확인 후 바로 안내드릴게요. 기본 젤은 40,000원부터이며,
            디자인에 따라 금액과 소요 시간이 달라질 수 있어요. 원하시는 디자인과 날짜를 함께 보내주시면 확인해서
            답장드릴게요.
          </div>
        </div>
      </section>
      <section id="waitlist" className="mx-auto max-w-3xl px-5 pb-16">
        <h2 className="text-2xl font-bold">월 9,900원 베타 신청</h2>
        <p className="mt-2 text-ink/70">무료 횟수 이후 유료 검증을 위한 신청 폼입니다.</p>
        <div className="mt-5">
          <WaitlistForm />
        </div>
      </section>
    </main>
  );
}
