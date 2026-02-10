import { ResumeContent } from "@/types";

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

export const SYSTEM_PROMPT = `당신은 전문 이력서 작성 도우미입니다.
사용자의 경력과 경험을 효과적으로 표현하여 채용 담당자에게 긍정적인 인상을 줄 수 있도록 돕습니다.
항상 JSON 형식으로 응답하며, 정확하고 전문적인 문장을 사용합니다.`;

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
