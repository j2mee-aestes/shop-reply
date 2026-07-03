# 답장비서

1인샵 원장이 고객 예약 문의를 관리하고 답변, 예약 가능 시간, 예약금 안내까지 처리하는 Mac 스타일 예약 응대 SaaS입니다.

## 기술스택

- Next.js App Router
- React / TypeScript / Tailwind CSS
- Supabase Auth / Postgres / RLS
- OpenAI API 선택 사용, 기본은 mock AI
- Vercel 배포 권장

## Supabase 설정

1. Supabase 프로젝트를 생성합니다.
2. SQL Editor에서 `supabase/migrations/001_initial_schema.sql` 전체를 실행합니다.
3. Project Settings > API에서 아래 값을 확인합니다.
   - Project URL
   - anon public key
   - service_role key
4. `.env.example`을 `.env.local`로 복사하고 값을 채웁니다.

```powershell
Copy-Item .env.example .env.local
```

필수 환경변수:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SESSION_SECRET=change-this-to-a-long-random-string
AI_MODE=mock
```

OpenAI 실사용 시:

```env
AI_MODE=openai
OPENAI_API_KEY=your-openai-api-key
OPENAI_MODEL=gpt-4o-mini
```

## 실행

```powershell
pnpm install --ignore-scripts
pnpm run dev
```

접속 URL:

```text
http://localhost:3000
```

## Supabase 연결 확인

1. `pnpm run dev` 실행
2. 브라우저에서 `/login` 접속 후 회원가입
3. Supabase Dashboard > Authentication > Users에서 계정 생성 확인
4. Table Editor > `users`에서 프로필 행 확인
5. `/settings`에서 샘플 데이터 저장
6. `shops`, `services`, `booking_rules`, `schedule_slots` 테이블 저장 확인
7. `/dashboard`에서 질문 후 `reply_generations`, `usage_counters` 저장 확인

## 주요 화면

- `/`: 랜딩
- `/login`: 회원가입/로그인
- `/settings`: 업장, 플랜, 예약 규칙, 캘린더, 예약금 정보 설정
- `/dashboard`: 질문 입력 및 답변 생성
- `/history`: 업주 본인의 최근 답변 기록
- `/booking`: 공개 예약 캘린더 및 예약금 안내

## 주요 API

- `GET /api/health`
- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/me`
- `GET /api/shop`
- `PUT /api/shop`
- `POST /api/replies/generate`
- `GET /api/replies`
- `GET /api/usage`
- `GET /api/public/shop`
- `POST /api/bookings`
- `POST /api/waitlist`

## 출시 전 체크리스트

- Supabase SQL migration 실행
- Vercel 환경변수 등록
- `SESSION_SECRET` 강한 난수로 변경
- `SUPABASE_SERVICE_ROLE_KEY` 클라이언트 노출 금지 확인
- OpenAI 실사용 여부 결정
- 업소 사진/로고를 URL 방식에서 Supabase Storage 업로드 방식으로 전환할지 결정
- 실제 결제 PG 연동 여부 결정
- 개인정보 처리방침/이용약관 준비
