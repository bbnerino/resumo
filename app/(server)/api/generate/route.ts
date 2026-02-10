import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/app/(server)/services/auth.service";
import { AIService } from "@/app/(server)/services/ai.service";
import { ExperienceService } from "@/app/(server)/services/experience.service";
import { ResumeService } from "@/app/(server)/services/resume.service";
import { generateText } from "@/lib/openai/client";
import { SYSTEM_PROMPT, getRAGResumePrompt } from "@/lib/openai/prompts";
import type { ResumeContent } from "@/types";

/**
 * POST /api/generate
 * AI로 이력서 콘텐츠 생성 (RAG 지원)
 */
export async function POST(request: NextRequest) {
  try {
    const user = await AuthService.getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "인증이 필요합니다" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { prompt, context, section, resumeId, useRAG } = body;

    if (!prompt) {
      return NextResponse.json(
        { success: false, error: "프롬프트를 입력해주세요" },
        { status: 400 }
      );
    }

    // RAG 사용 여부 확인
    if (useRAG) {
      console.log(`🔍 RAG 기반 이력서 생성 시작`);

      // 1. 프롬프트로 관련 경험 검색
      const relevantExperiences = await ExperienceService.findRelevantExperiences(
        user.id,
        prompt,
        10 // 최대 10개 경험
      );

      console.log(`📦 ${relevantExperiences.length}개의 관련 경험을 찾았습니다`);

      if (relevantExperiences.length === 0) {
        return NextResponse.json(
          {
            success: false,
            error: "관련된 경험을 찾을 수 없습니다. 먼저 경험을 업로드해주세요.",
          },
          { status: 400 }
        );
      }

      // 2. RAG 기반 프롬프트 생성
      const ragPrompt = getRAGResumePrompt(prompt, relevantExperiences);

      // 3. GPT로 생성
      console.log(`🤖 GPT-4o API 호출 중 (RAG)...`);

      const { text, usage } = await generateText(ragPrompt, SYSTEM_PROMPT);

      // 4. JSON 파싱
      let generatedContent: Partial<ResumeContent>;
      try {
        const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/);
        const jsonText = jsonMatch ? jsonMatch[1] : text;
        generatedContent = JSON.parse(jsonText);
        console.log(`✅ RAG 기반 이력서 생성 완료`);
      } catch (e) {
        console.error("JSON 파싱 실패:", e);
        generatedContent = { summary: text };
      }

      // 5. 이력서 저장 (resumeId가 있으면 업데이트, 없으면 생성)
      let resume;
      if (resumeId) {
        resume = await ResumeService.updateResume(resumeId, user.id, {
          content: generatedContent,
        });
      } else {
        const title = prompt.substring(0, 50) + (prompt.length > 50 ? "..." : "");
        resume = await ResumeService.createResume(
          user.id,
          title,
          generatedContent as ResumeContent
        );
      }

      return NextResponse.json({
        success: true,
        data: {
          resume,
          content: generatedContent,
          tokensUsed: usage.total_tokens,
          usedExperiences: relevantExperiences.map((exp: any) => exp.id),
          relevantExperiencesCount: relevantExperiences.length,
        },
        message: "이력서가 생성되었습니다",
      });
    } else {
      // 기존 방식 (RAG 없이)
      const result = await AIService.generateResumeContent(
        user.id,
        prompt,
        context,
        section,
        resumeId
      );

      return NextResponse.json({
        success: true,
        data: result,
      });
    }
  } catch (error: any) {
    console.error("AI 생성 오류:", error);
    return NextResponse.json(
      { success: false, error: error.message || "생성 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}
