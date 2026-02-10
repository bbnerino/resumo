# 🚀 Supabase 프로젝트 설정 가이드

Supabase를 처음 사용하시는 분들을 위한 단계별 가이드입니다.

## 📋 사전 준비

- GitHub 또는 Google 계정
- 이메일 인증 가능한 환경

---

## Step 1: Supabase 회원가입

1. **웹사이트 접속**
   - https://supabase.com 방문

2. **회원가입**
   - 우측 상단 "Start your project" 또는 "Sign Up" 클릭
   - GitHub 계정 또는 Google 계정으로 가입 (권장: GitHub)
   - 이메일 인증 링크 클릭

---

## Step 2: 새 프로젝트 생성

1. **대시보드 접속**
   - 로그인 후 자동으로 대시보드로 이동
   - 또는 https://app.supabase.com 접속

2. **Organization 생성 (처음이라면)**
   - Organization Name: 원하는 이름 입력 (예: "My Projects")
   - Plan: Free (무료) 선택
   - "Create Organization" 클릭

3. **새 프로젝트 생성**
   - "New Project" 버튼 클릭
   - 아래 정보 입력:

   ```
   Project Name: resume-ai
   Database Password: [강력한 비밀번호 생성 - 꼭 저장하세요!]
   Region: Northeast Asia (Seoul) [한국 사용자에게 가장 빠름]
   Pricing Plan: Free
   ```

4. **프로젝트 생성 완료**
   - "Create new project" 클릭
   - ⏳ 약 2-3분 소요 (커피 한 잔 ☕)

---

## Step 3: API 키 확인 및 복사

프로젝트가 생성되면:

1. **Settings 메뉴 이동**
   - 좌측 사이드바 하단 "⚙️ Settings" 클릭
   - "API" 탭 선택

2. **필요한 정보 복사**

   아래 3가지 값을 복사해서 메모장에 저장:

   - **Project URL**
     ```
     예시: https://abcdefghijk.supabase.co
     ```

   - **anon public key** (공개 키)
     ```
     eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
     (매우 긴 문자열)
     ```

   - **service_role key** (서비스 키) 🔒 **절대 공개하지 마세요!**
     ```
     eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
     (매우 긴 문자열)
     ```

   ⚠️ **주의**: service_role 키는 절대 GitHub에 커밋하지 마세요!

---

## Step 4: 데이터베이스 스키마 실행

1. **SQL Editor 이동**
   - 좌측 사이드바에서 "🛠️ SQL Editor" 클릭
   - "New Query" 버튼 클릭

2. **스키마 실행**
   - 프로젝트 루트의 `schema.sql` 파일 내용 전체 복사
   - SQL Editor에 붙여넣기
   - 우측 하단 "Run" 버튼 클릭 (또는 Ctrl/Cmd + Enter)

3. **성공 확인**
   - 하단에 "Success. No rows returned" 메시지 확인
   - 또는 "X rows affected" 메시지 확인

4. **테이블 확인**
   - 좌측 사이드바 "📊 Table Editor" 클릭
   - `resumes`, `generations`, `embeddings` 테이블 확인

---

## Step 5: Authentication 설정 (선택사항)

기본 설정으로도 충분하지만, 추가 설정을 원하시면:

1. **Authentication 메뉴 이동**
   - 좌측 사이드바 "🔐 Authentication" 클릭
   - "Providers" 탭 선택

2. **Email Provider 확인**
   - Email이 기본으로 활성화되어 있는지 확인
   - "Enable Email Signup" 토글 ON

3. **추가 Provider (선택사항)**
   - Google, GitHub 등 소셜 로그인을 원하면 설정
   - 초기에는 Email만으로 충분합니다

---

## ✅ 완료 체크리스트

- [ ] Supabase 계정 생성
- [ ] 프로젝트 생성 완료
- [ ] API 키 3개 복사 (URL, anon, service_role)
- [ ] schema.sql 실행 완료
- [ ] 테이블 3개 확인 (resumes, generations, embeddings)

---

## 🔐 환경 변수 설정

이제 프로젝트 루트에 `.env.local` 파일을 생성하고:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_public_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Anthropic (이미 보유하신 키)
ANTHROPIC_API_KEY=your_anthropic_api_key

# JWT (랜덤 문자열 생성)
JWT_SECRET=your_random_secret_minimum_32_characters
```

### JWT_SECRET 생성 방법

터미널에서 실행:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

또는 온라인 도구:
- https://generate-secret.vercel.app/32

---

## 🎉 다음 단계

Supabase 설정이 완료되었습니다! 이제:

1. `.env.local` 파일에 API 키 입력
2. Next.js 프로젝트 초기화
3. 코딩 시작! 🚀

---

## 📚 참고 자료

- Supabase 공식 문서: https://supabase.com/docs
- RLS (Row Level Security): https://supabase.com/docs/guides/auth/row-level-security
- pgvector 가이드: https://supabase.com/docs/guides/ai/vector-columns

---

## ❓ 문제 해결

### 프로젝트 생성이 안 돼요
- Organization이 생성되었는지 확인
- Free tier는 Organization당 2개 프로젝트 제한

### SQL 실행 시 오류가 나요
- pgvector extension 활성화 오류: 무시해도 됩니다 (이미 활성화됨)
- 권한 오류: Supabase 대시보드에서 실행하는지 확인

### API 키를 어디서 찾나요?
- Settings > API 메뉴에서 확인

---

**준비가 되셨다면 제게 알려주세요!** ✅
"Supabase 설정 완료했어요" 라고 말씀해주시면 다음 단계로 진행하겠습니다.
