import type { BookingRule, Service, Shop } from "@/types/domain";

export function detectIntent(message: string) {
  const text = message.toLowerCase();
  if (text.includes("취소") || text.includes("환불")) return "cancellation";
  if (text.includes("변경") || text.includes("미뤄") || text.includes("시간 바")) return "change";
  if (text.includes("가격") || text.includes("얼마") || text.includes("비용")) return "price";
  if (text.includes("가능") || text.includes("예약") || text.includes("시간")) return "availability";
  if (text.includes("주차")) return "parking";
  if (text.includes("소요") || text.includes("얼마나")) return "duration";
  return "general";
}

export function buildReplyPrompt(input: {
  shop: Shop;
  services: Service[];
  bookingRule: BookingRule | null;
  customerMessage: string;
  tone: string;
  extraNote: string;
}) {
  const servicesText = input.services
    .map((service) => `- ${service.name}: ${service.price_text}, ${service.duration_text}, ${service.description}`)
    .join("\n");

  return `
너는 1인 네일샵 사장님을 돕는 예약 문의 답변 작성 도우미다.
아래 저장된 업장 정보만 근거로 카카오톡/인스타 DM에 붙여넣기 좋은 한국어 답변을 작성하라.

규칙:
- 예약 가능 시간은 확정하지 말고, 확인 후 안내하겠다고 말한다.
- 저장된 정보에 없는 가격을 만들지 않는다.
- 의료적 효능, 과장 표현, 환불 확정 표현을 피한다.
- 자동 발송 문구처럼 보이지 않게 자연스럽게 쓴다.
- 3-6문장으로 짧게 쓴다.

업장:
- 이름: ${input.shop.name}
- 위치: ${input.shop.address_note}
- 영업시간: ${input.shop.hours_note}
- 휴무: ${input.shop.closed_days_note}
- 주차: ${input.shop.parking_note}

메뉴:
${servicesText || "- 저장된 메뉴 없음"}

예약 규칙:
- 예약금: ${input.bookingRule?.deposit_policy || "저장된 정보 없음"}
- 취소: ${input.bookingRule?.cancellation_policy || "저장된 정보 없음"}
- 변경: ${input.bookingRule?.change_policy || "저장된 정보 없음"}
- 노쇼: ${input.bookingRule?.no_show_policy || "저장된 정보 없음"}
- 당일 예약: ${input.bookingRule?.same_day_policy || "저장된 정보 없음"}
- 지각: ${input.bookingRule?.late_policy || "저장된 정보 없음"}
- 추가 규칙: ${input.bookingRule?.custom_rules?.join(" / ") || "없음"}

답변 톤: ${input.tone}
추가 메모: ${input.extraNote || "없음"}
고객 문의: ${input.customerMessage}
`.trim();
}

export function buildMockReply(input: {
  shop: Shop;
  services: Service[];
  bookingRule: BookingRule | null;
  customerMessage: string;
  tone: string;
  extraNote: string;
}) {
  const intent = detectIntent(input.customerMessage);
  const firstService = input.services[0];
  const greeting = input.tone === "short" ? "안녕하세요." : "안녕하세요 :)";
  const parts = [greeting];

  if (intent === "price") {
    parts.push(
      firstService
        ? `${firstService.name}은 ${firstService.price_text}이며, 소요 시간은 ${firstService.duration_text || "시술 내용에 따라 달라질 수 있어요"}.`
        : "정확한 가격은 원하시는 시술을 확인한 뒤 안내드릴게요."
    );
  } else if (intent === "availability") {
    parts.push("가능 시간은 예약표 확인 후 바로 안내드릴게요.");
    if (firstService) parts.push(`${firstService.name} 기준 가격은 ${firstService.price_text}부터입니다.`);
  } else if (intent === "parking") {
    parts.push(input.shop.parking_note || "주차 가능 여부는 확인 후 안내드릴게요.");
  } else if (intent === "cancellation") {
    parts.push(input.bookingRule?.cancellation_policy || "취소 가능 여부는 예약 내역 확인 후 안내드릴게요.");
  } else if (intent === "change") {
    parts.push(input.bookingRule?.change_policy || "예약 변경 가능 여부는 예약표 확인 후 안내드릴게요.");
  } else if (intent === "duration") {
    parts.push(firstService?.duration_text ? `소요 시간은 ${firstService.duration_text} 정도로 예상됩니다.` : "소요 시간은 시술 내용에 따라 달라질 수 있어요.");
  } else {
    parts.push("문의 주신 내용은 확인 후 자세히 안내드릴게요.");
  }

  if (input.bookingRule?.deposit_policy && ["availability", "price", "general"].includes(intent)) {
    parts.push(`예약 확정 시 ${input.bookingRule.deposit_policy} 안내드리고 있습니다.`);
  }

  if (input.extraNote) parts.push(input.extraNote);
  parts.push("원하시는 날짜와 시간을 함께 보내주시면 확인해서 답장드릴게요.");
  return parts.join(" ");
}
