# Resume - AI 이력서 생성 서비스

## 📐 서비스 아키텍처

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client Layer                             │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Next.js 15 (App Router)                                  │  │
│  │  - TailwindCSS + shadcn/ui (Claude Orange Theme)         │  │
│  │  - Zustand (State Management)                            │  │
│  │  - Lucide React (Icons)                                  │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ▼ HTTP/REST
┌─────────────────────────────────────────────────────────────────┐
│                      API Layer (Next.js)                         │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Next.js API Routes (/app/api/*)                         │  │
│  │  ├─ /api/auth/*           → JWT 인증                     │  │
│  │  ├─ /api/resume/*         → 이력서 CRUD                  │  │
│  │  ├─ /api/generate/*       → LLM 생성 (Claude)           │  │
│  │  └─ /api/analyze/*        → 이력서 분석 & 피드백          │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
          ▼                        ▼                      ▼
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Supabase DB   │    │   LangChain      │    │ Vector Store    │
│                 │    │                  │    │                 │
│  - PostgreSQL   │    │  ┌────────────┐  │    │  - Supabase     │
│  - Auth         │    │  │  Claude    │  │    │    pgvector     │
│  - Storage      │    │  │  Sonnet    │  │    │    (추천)       │
│  - Realtime     │    │  │  4.5       │  │    │                 │
│                 │    │  └────────────┘  │    │  OR             │
│  Tables:        │    │                  │    │  - Pinecone     │
│  - users        │    │  Chains:         │    │  - Weaviate     │
│  - resumes      │    │  - Prompt        │    │                 │
│  - templates    │    │  - Memory        │    │  용도:          │
│  - generations  │    │  - RAG           │    │  - 템플릿 검색   │
│                 │    │                  │    │  - 예시 검색     │
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

## 🏗️ 기술 스택

### Frontend
- **Framework**: Next.js 15 (App Router)
- **Styling**: TailwindCSS + shadcn/ui
- **State Management**: Zustand
- **Icons**: Lucide React
- **Color Scheme**: Claude Orange (#FF6B35) as primary

### Backend
- **API**: Next.js API Routes (서버리스)
- **Database**: Supabase (PostgreSQL)
- **Authentication**: JWT + Supabase Auth
- **AI/LLM**:
  - Claude 4.5 Sonnet (Anthropic)
  - LangChain (오케스트레이션)
- **Vector Store**: Supabase pgvector (추천) 또는 Pinecone

## 💡 왜 Next.js로 LLM 서버가 가능한가?

### ✅ 장점
1. **API Routes**: 서버리스 함수로 LLM API 호출 처리
2. **Edge Runtime**: 빠른 응답 속도 (옵션)
3. **환경 변수**: API 키 안전하게 관리 (서버사이드)
4. **스트리밍**: LLM 응답 실시간 스트리밍 지원
5. **풀스택**: 프론트엔드/백엔드 단일 레포지토리

### 📦 예시 구조
```typescript
// app/api/generate/route.ts
export async function POST(req: Request) {
  const { prompt } = await req.json()

  // LangChain + Claude 호출
  const response = await llmChain.call({ prompt })

  return Response.json(response)
}
```

## 🗄️ Supabase 스키마 (간단한 예시)

```sql
-- Users (Supabase Auth 기본 테이블 활용)

-- Resumes
CREATE TABLE resumes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id),
  title TEXT NOT NULL,
  content JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- AI Generations (생성 이력 추적)
CREATE TABLE generations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  resume_id UUID REFERENCES resumes(id),
  prompt TEXT,
  response TEXT,
  model TEXT DEFAULT 'claude-sonnet-4.5',
  tokens_used INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Vector Embeddings (RAG용)
CREATE TABLE embeddings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  content TEXT,
  embedding vector(1536), -- Claude embeddings 차원
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- pgvector extension 활성화
CREATE EXTENSION IF NOT EXISTS vector;
```

## 🔄 데이터 플로우

1. **사용자 입력** → Client (Zustand 상태 관리)
2. **API 요청** → Next.js API Routes
3. **인증 확인** → JWT 검증
4. **벡터 검색** (옵션) → Supabase pgvector (유사 이력서 예시)
5. **LLM 호출** → LangChain → Claude API
6. **DB 저장** → Supabase (이력서 + 생성 이력)
7. **응답 반환** → Client (실시간 스트리밍 가능)

## 🎨 UI/UX 컨셉

- **Primary Color**: `#FF6B35` (Claude Orange)
- **Secondary Color**: `#2D3748` (Dark Gray)
- **Accent**: `#F7B731` (Warm Yellow)
- **Components**: shadcn/ui 기반 커스터마이징

## 🚀 핵심 기능

1. ✍️ AI 기반 이력서 생성
2. 📝 실시간 편집 & 미리보기
3. 🎯 맞춤형 템플릿 추천 (RAG)
4. 📊 이력서 분석 & 피드백
5. 💾 클라우드 저장 (Supabase)
6. 🔐 안전한 인증 (JWT)

## 📌 Vector Store 선택 가이드

| Option | 장점 | 단점 |
|--------|------|------|
| **Supabase pgvector** | DB 통합, 비용 효율적 | 대규모 스케일링 제한적 |
| Pinecone | 고성능, 관리형 | 추가 비용 |
| Weaviate | 오픈소스, 유연 | 직접 호스팅 필요 |

**추천**: 초기에는 **Supabase pgvector**로 시작 (DB와 통합, 간단)

## 🔧 환경 변수 (.env.local)

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Anthropic Claude
ANTHROPIC_API_KEY=

# JWT
JWT_SECRET=

# Optional: Other Vector DB
PINECONE_API_KEY=
```

## 📦 다음 단계

1. [ ] Next.js 프로젝트 초기화
2. [ ] Supabase 프로젝트 생성 & 스키마 설정
3. [ ] shadcn/ui + TailwindCSS 설정
4. [ ] JWT 인증 구현
5. [ ] LangChain + Claude 통합
6. [ ] Vector Store 설정 (pgvector)
7. [ ] 핵심 UI 컴포넌트 개발

---

**결론**: Next.js만으로도 충분히 LLM 서버를 구현할 수 있습니다! 🚀
