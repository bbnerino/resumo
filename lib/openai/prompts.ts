import { ResumeContent, JobPosting } from "@/types";

// ==================================================
// 시스템 프롬프트
// ==================================================

export const SYSTEM_PROMPT = `당신은 전문 이력서 작성 도우미입니다.
사용자의 경력과 경험을 효과적으로 표현하여 채용 담당자에게 긍정적인 인상을 줄 수 있도록 돕습니다.
항상 JSON 형식으로 응답하며, 정확하고 전문적인 문장을 사용합니다.`;

export const JOB_BASED_SYSTEM_PROMPT = `당신은 전문 이력서 작성 컨설턴트입니다.
주어진 공고와 사용자의 경험을 분석하여 맞춤형 이력서를 작성해야 합니다.

**중요 지침:**
1. 공고의 요구사항과 키워드를 면밀히 분석하세요
2. 사용자의 경험 중 공고와 관련성 높은 내용을 우선적으로 활용하세요
3. 경험을 공고에 맞게 재구성하되, 사실을 왜곡하지 마세요
4. STAR 기법(Situation, Task, Action, Result)을 활용하여 구체적으로 작성하세요
5. 성과는 가능한 정량적으로 표현하세요
6. JSON 형식으로 응답하세요`;

// ==================================================
// 기본 이력서 생성 프롬프트
// ==================================================

export function getResumeGenerationPrompt(
  userInput: string,
  context?: Partial<ResumeContent>,
  section?: keyof ResumeContent
): string {
  const basePrompt = `당신은 전문 이력서 작성 전문가입니다. 사용자의 정보를 바탕으로 효과적이고 전문적인 이력서 콘텐츠를 생성해주세요.

다음 가이드라인을 따라주세요:
1. 구체적이고 측정 가능한 성과 중심으로 작성
2. 액션 동사로 시작하는 문장 사용
3. 간결하고 명확한 표현
4. 직무와 관련된 키워드 포함
5. 한국어로 작성 (영문 이력서는 요청시에만)`;

  let prompt = basePrompt + "\n\n";

  if (section) {
    prompt += `[요청 섹션: ${section}]\n\n`;
  }

  if (context) {
    prompt += "[기존 이력서 정보]\n";
    prompt += JSON.stringify(context, null, 2);
    prompt += "\n\n";
  }

  prompt += `[사용자 입력]\n${userInput}\n\n`;
  prompt += `[출력 형식]\nJSON 형식으로 응답해주세요. 다음 구조를 따라주세요:\n`;

  if (section === "summary") {
    prompt += `{ "summary": "요약 텍스트" }`;
  } else if (section === "experience") {
    prompt += `{
  "experience": [{
    "id": "unique-id",
    "company": "회사명",
    "position": "직책",
    "location": "위치",
    "startDate": "YYYY-MM",
    "endDate": "YYYY-MM",
    "current": false,
    "description": "역할 설명",
    "achievements": ["성과1", "성과2", "성과3"]
  }]
}`;
  } else if (section === "education") {
    prompt += `{
  "education": [{
    "id": "unique-id",
    "school": "학교명",
    "degree": "학위",
    "field": "전공",
    "location": "위치",
    "startDate": "YYYY-MM",
    "endDate": "YYYY-MM",
    "current": false,
    "gpa": "학점",
    "description": "추가 설명"
  }]
}`;
  } else if (section === "skills") {
    prompt += `{ "skills": ["스킬1", "스킬2", "스킬3"] }`;
  } else if (section === "projects") {
    prompt += `{
  "projects": [{
    "id": "unique-id",
    "name": "프로젝트명",
    "description": "프로젝트 설명 및 역할",
    "technologies": ["기술1", "기술2"],
    "url": "https://...",
    "startDate": "YYYY-MM",
    "endDate": "YYYY-MM"
  }]
}`;
  } else {
    // 전체 이력서 생성
    prompt += `{
  "personal": {
    "name": "이름",
    "email": "이메일",
    "phone": "전화번호",
    "location": "위치",
    "website": "웹사이트",
    "linkedin": "링크드인",
    "github": "깃허브"
  },
  "summary": "경력 요약",
  "experience": [],
  "education": [],
  "skills": [],
  "projects": []
}`;
  }

  return prompt;
}

// ==================================================
// RAG 기반 이력서 생성 프롬프트
// ==================================================

export function getRAGResumePrompt(
  userPrompt: string,
  relevantExperiences: any[]
): string {
  return `# 사용자 요청
${userPrompt}

# 사용자의 프로젝트 경험

${relevantExperiences
    .map(
      (exp: any, idx: number) => `
## 경험 ${idx + 1}: ${exp.title}
**관련도:** ${(exp.relevance_score * 100).toFixed(1)}%

**내용:**
${exp.content}
`
    )
    .join("\n---\n")}

---

# 작성 요청

위 경험들을 바탕으로 전문적인 이력서를 작성해주세요.

**JSON 응답 형식:**
{
  "personal": {
    "name": "이름",
    "email": "이메일",
    "phone": "전화번호",
    "location": "위치"
  },
  "summary": "경력 요약 (3-5문장, 경험 기반)",
  "experience": [
    {
      "id": "uuid",
      "company": "회사명",
      "position": "직책",
      "startDate": "YYYY-MM",
      "endDate": "YYYY-MM",
      "current": false,
      "description": "역할 설명",
      "achievements": ["성과1", "성과2", "성과3"]
    }
  ],
  "skills": ["스킬1", "스킬2", "스킬3"],
  "projects": [
    {
      "id": "uuid",
      "name": "프로젝트명",
      "description": "프로젝트 설명",
      "technologies": ["기술1", "기술2"],
      "startDate": "YYYY-MM",
      "endDate": "YYYY-MM"
    }
  ]
}

**중요:**
- 업로드된 경험을 기반으로 구체적으로 작성
- 성과는 정량적으로 표현
- 경험에 없는 내용은 추가하지 말 것`;
}

// ==================================================
// 공고 기반 이력서 생성 프롬프트
// ==================================================

export function getJobBasedResumePrompt(
  jobPosting: JobPosting,
  relevantExperiences: any[]
): string {
  return `# 공고 정보
**직무:** ${jobPosting.title}
${jobPosting.company ? `**회사:** ${jobPosting.company}` : ""}

**공고 내용:**
${jobPosting.description}

${
  jobPosting.requirements && jobPosting.requirements.length > 0
    ? `
**필수 요구사항:**
${jobPosting.requirements.map((req) => `- ${req}`).join("\n")}
`
    : ""
}

${
  jobPosting.responsibilities && jobPosting.responsibilities.length > 0
    ? `
**주요 업무:**
${jobPosting.responsibilities.map((resp) => `- ${resp}`).join("\n")}
`
    : ""
}

---

# 사용자의 관련 경험

${relevantExperiences
  .map(
    (exp: any, idx: number) => `
## 경험 ${idx + 1}: ${exp.title}
**관련도:** ${(exp.relevance_score * 100).toFixed(1)}%

**내용:**
${exp.content}

${exp.matched_chunks?.length > 0 ? `**매칭된 부분:**\n${exp.matched_chunks.map((chunk: any) => `- ${chunk.content.substring(0, 100)}... (유사도: ${(chunk.similarity * 100).toFixed(1)}%)`).join("\n")}` : ""}
`
  )
  .join("\n---\n")}

---

# 작성 요청

위 공고와 경험을 바탕으로 맞춤형 이력서를 작성해주세요.
공고의 키워드와 요구사항을 반영하되, 경험의 사실을 기반으로 작성하세요.

**JSON 응답 형식:**
{
  "summary": "공고에 맞춘 요약문 (3-5문장)",
  "experience": [
    {
      "id": "uuid",
      "company": "회사명",
      "position": "직책",
      "startDate": "YYYY-MM",
      "endDate": "YYYY-MM",
      "current": false,
      "description": "역할 요약",
      "achievements": ["성과1", "성과2", "성과3"]
    }
  ],
  "skills": ["스킬1", "스킬2", "스킬3"],
  "projects": [
    {
      "id": "uuid",
      "name": "프로젝트명",
      "description": "프로젝트 설명 및 성과",
      "technologies": ["기술1", "기술2"],
      "startDate": "YYYY-MM",
      "endDate": "YYYY-MM"
    }
  ]
}`;
}

// ==================================================
// 이력서 분석 프롬프트
// ==================================================

export function getResumeAnalysisPrompt(resume: ResumeContent): string {
  return `다음 이력서를 분석하고 개선점을 제안해주세요:

${JSON.stringify(resume, null, 2)}

다음 항목들을 평가해주세요:
1. 전반적인 구조와 완성도
2. 각 섹션의 충실도
3. 성과 중심 작성 여부
4. 키워드 최적화
5. 개선이 필요한 부분

JSON 형식으로 응답해주세요:
{
  "score": 85,
  "strengths": ["강점1", "강점2"],
  "improvements": ["개선점1", "개선점2"],
  "suggestions": {
    "summary": "요약 섹션 개선 제안",
    "experience": "경력 섹션 개선 제안",
    "skills": "스킬 섹션 개선 제안"
  }
}`;
}

// ==================================================
// 요약문 개선 프롬프트
// ==================================================

export function getSummaryImprovementPrompt(summary: string): string {
  return `다음 요약문을 더 전문적이고 임팩트있게 개선해주세요:

${summary}

개선된 요약문만 JSON 형식으로 응답하세요:
{ "summary": "개선된 요약문" }`;
}
