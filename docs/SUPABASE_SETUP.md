# Supabase 연결 설정

## 1. Supabase 프로젝트 생성

Supabase에서 새 프로젝트를 만든 뒤 SQL Editor에서 다음 파일을 실행합니다.

```text
supabase/migrations/001_initial_schema.sql
supabase/migrations/002_anon_access.sql
```

두 파일은 SupaSCM의 PostgreSQL 테이블, 인덱스, RLS, 재고 집계 RPC와 현재 MVP용 Anon 접근 정책을 생성합니다. 이미 `001_initial_schema.sql`을 실행했다면 `002_anon_access.sql`만 추가로 실행하면 됩니다.

## 2. Vercel 환경변수

Vercel Project Settings → Environment Variables에 다음 값을 등록합니다.

```env
DATABASE_PROVIDER=supabase
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<Supabase Project Settings의 anon public key>
```

Anon 키는 공개 키이므로 `NEXT_PUBLIC_` 접두사를 사용해도 됩니다. 단, 현재 로그인 기능이 없기 때문에 `002_anon_access.sql`은 MVP 동작을 위해 anon/authenticated 역할에 읽기·입력·수정 정책을 열어 둡니다. 실제 운영 데이터에는 반드시 Supabase Auth와 `auth.uid()` 기반 workspace 정책을 추가해야 합니다.

## 3. 로컬 모드

`.env.local`을 만들고 다음처럼 설정하면 기존 SQLite를 사용합니다.

```env
DATABASE_PROVIDER=sqlite
```

환경변수가 없을 때도 SQLite가 기본값입니다.

## 4. 연결 확인

배포 후 다음 주소를 호출합니다.

```text
/api/health
```

정상적인 Supabase 모드 응답 예시는 다음과 같습니다.

```json
{
  "ok": true,
  "database": "supabase",
  "supabaseConfigured": true,
  "environment": "vercel"
}
```

## 5. 현재 보안 경계

현재 API는 Supabase Anon 키로 데이터베이스에 접근합니다. 테이블에는 RLS가 활성화되어 있지만 로그인 기능이 아직 없어 MVP 정책은 공개 읽기·입력·수정을 허용합니다. 사용자 로그인과 사용자별 workspace 권한을 추가할 때 `002_anon_access.sql`의 정책을 `auth.uid()` 기반 정책으로 교체해야 합니다.
