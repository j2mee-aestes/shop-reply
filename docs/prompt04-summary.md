# Prompt 04 수정 요청용 요약본

현재 제품명: 답장비서

현재 기술스택: Next.js App Router, React, TypeScript, Tailwind CSS, Supabase Auth/Postgres, mock/OpenAI AI provider

구현된 기능:

- 랜딩페이지
- 회원가입/로그인/로그아웃
- 업장 정보 저장
- 가격표/서비스 메뉴 저장
- 예약 규칙 저장
- 고객 문의 기반 답변 생성
- mock AI 기본 응답
- OpenAI API 선택 사용
- 월 20회 사용량 제한
- 최근 답변 기록
- 답변 복사
- Mac 스타일 UI
- 공개 예약 캘린더
- 예약 요청 및 예약금 안내
- 업소 사진/브랜드 로고 URL 설정
- 베타 대기자 신청
- 일관된 API 성공/오류 응답

미구현 기능:

- Supabase Auth 실제 연동
- Supabase DB 실제 연동
- 실제 결제
- 카카오톡/인스타/네이버 자동 연동
- 관리자 페이지
- 예약 캘린더
- CRM

현재 폴더 구조:

- app: 페이지와 API 라우트
- components: 공통 UI
- lib/ai: AI provider와 프롬프트
- lib/db: Supabase 클라이언트
- lib/auth.ts: 로컬 세션 인증
- lib/usage.ts: 월 사용량 제한
- supabase/migrations: Supabase 전환용 스키마
- docs: 다음 단계 요약

주요 API:

- GET /api/health
- POST /api/auth/signup
- POST /api/auth/login
- POST /api/auth/logout
- GET /api/me
- GET /api/shop
- PUT /api/shop
- POST /api/replies/generate
- GET /api/replies
- GET /api/usage
- POST /api/waitlist

주요 화면:

- /
- /login
- /settings
- /dashboard
- /history

DB 구조:

- users
- shops
- services
- booking_rules
- reply_generations
- usage_counters
- waitlist

인증 상태: Supabase Auth 이메일/비밀번호 기반. 앱 세션은 httpOnly cookie 사용.

결제 상태: 미구현. 무료 월 20회 제한과 waitlist로 대체.

실행 방법:

```bash
cd shop-reply
cp .env.example .env.local
npm install
npm run dev
```

확인된 문제:

- OpenAI 키가 없으면 mock 응답만 사용

개선 후보:

- Supabase Auth/Postgres 실제 연결
- 답변 프롬프트 품질 개선
- 유료 베타 CTA UX 개선
- 사용량 제한 UI 강화
- 답변 즐겨찾기

다음에 요청하면 좋은 수정사항:

- "Supabase 실제 연동으로 전환해라"
- "OpenAI 답변 품질을 네일샵 톤에 맞게 개선해라"
- "Vercel 배포 전 환경변수와 DB 설정을 정리해라"
- "유료 베타 신청 CTA와 가격 페이지를 개선해라"
