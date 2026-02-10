import { generateText } from "@/app/(server)/openai/client";
import {
  getResumeGenerationPrompt,
  SYSTEM_PROMPT,
} from "@/app/(server)/openai/prompts";
import { GenerationRepository } from "../repositories/generation.repository";
import { ResumeRepository } from "../repositories/resume.repository";
import type { ResumeContent } from "@/types";

export class AIService {
  /**
   * AI로 이력서 콘텐츠 생성
   */
  static async generateResumeContent(
    userId: string,
    prompt: string,
    context?: Partial<ResumeContent>,
    section?: keyof ResumeContent,
    resumeId?: string
  ) {
    try {
      // 이력서 ID가 제공된 경우 소유권 확인
      if (resumeId) {
        await ResumeRepository.findById(resumeId, userId);
      }

      // 프롬프트 생성
      const fullPrompt = getResumeGenerationPrompt(prompt, context, section);

      // GPT로 생성
      const { text, usage } = await generateText(fullPrompt, SYSTEM_PROMPT);

      // JSON 파싱
      let generatedContent: Partial<ResumeContent>;
      try {
        // JSON 블록 추출 (```json ... ``` 형태인 경우)
        const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/);
        const jsonText = jsonMatch ? jsonMatch[1] : text;

        generatedContent = JSON.parse(jsonText);
      } catch (e) {
        // JSON 파싱 실패 시 텍스트 그대로 반환
        generatedContent = { summary: text };
      }

      // 생성 이력 저장 (resumeId가 있는 경우)
      if (resumeId) {
        await GenerationRepository.create(
          resumeId,
          prompt,
          text,
          "gpt-4o",
          usage.total_tokens
        );
      }

      return {
        content: generatedContent,
        tokensUsed: usage.total_tokens,
      };
    } catch (error: any) {
      console.error("AI 생성 오류:", error);
      throw new Error(error.message || "AI 생성 중 오류가 발생했습니다");
    }
  }

  /**
   * 이력서 분석 및 피드백
   */
  static async analyzeResume(
    userId: string,
    resumeId: string
  ) {
    try {
      // 이력서 조회
      const resume = await ResumeRepository.findById(resumeId, userId);

      // 분석 프롬프트
      const analysisPrompt = `다음 이력서를 분석하고 개선점을 제안해주세요:

${JSON.stringify(resume.content, null, 2)}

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
    "experience": "경력 섹션 개선 제안"
  }
}`;

      const { text, usage } = await generateText(analysisPrompt, SYSTEM_PROMPT);

      let analysis;
      try {
        // JSON 블록 추출
        const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/);
        const jsonText = jsonMatch ? jsonMatch[1] : text;

        analysis = JSON.parse(jsonText);
      } catch (e) {
        analysis = { raw: text };
      }

      // 분석 이력 저장
      await GenerationRepository.create(
        resumeId,
        "이력서 분석",
        text,
        "gpt-4o",
        usage.total_tokens
      );

      return {
        analysis,
        tokensUsed: usage.total_tokens,
      };
    } catch (error: any) {
      console.error("분석 오류:", error);
      throw new Error("이력서 분석 중 오류가 발생했습니다");
    }
  }
}
