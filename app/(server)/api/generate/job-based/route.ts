import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/app/(server)/services/auth.service";
import { ExperienceService } from "@/app/(server)/services/experience.service";
import { ResumeService } from "@/app/(server)/services/resume.service";
import { generateText } from "@/app/(server)/openai/client";
import {
  getJobBasedResumePrompt,
  JOB_BASED_SYSTEM_PROMPT,
} from "@/app/(server)/openai/prompts";
import type { JobPosting, ResumeContent } from "@/types";

/**
 * POST /api/generate/job-based
 * 공고 기반 맞춤형 이력서 생성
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
    const {
      jobPosting,
      resumeId,
      personalInfo,
    }: {
      jobPosting: JobPosting;
      resumeId?: string;
      personalInfo?: any;
    } = body;

    if (!jobPosting || !jobPosting.description) {
      return NextResponse.json(
        { success: false, error: "공고 내용을 입력해주세요" },
        { status: 400 }
      );
    }

    console.log(`🎯 공고 기반 이력서 생성 시작: ${jobPosting.title}`);

    // 1. 공고문으로 관련 경험 검색
    const relevantExperiences =
      await ExperienceService.findRelevantExperiences(
        user.id,
        jobPosting.description,
        10 // 최대 10개 경험
      );

    console.log(
      `📦 ${relevantExperiences.length}개의 관련 경험을 찾았습니다`
    );

    if (relevantExperiences.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error:
            "관련된 경험을 찾을 수 없습니다. 먼저 경험을 업로드해주세요.",
        },
        { status: 400 }
      );
    }

    // 2. 프롬프트 생성
    const userPrompt = getJobBasedResumePrompt(jobPosting, relevantExperiences);

    // 3. GPT-4o로 이력서 생성
    console.log(`🤖 GPT-4o API 호출 중...`);

    const { text, usage } = await generateText(
      userPrompt,
      JOB_BASED_SYSTEM_PROMPT
    );

    // 4. JSON 파싱
    let resumeContent: ResumeContent;
    try {
      // JSON 블록 추출 (```json ... ``` 형태인 경우)
      const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/);
      const jsonText = jsonMatch ? jsonMatch[1] : text;

      resumeContent = JSON.parse(jsonText);
      console.log(`✅ 이력서 생성 완료`);
    } catch (error) {
      console.error("JSON 파싱 실패:", error);
      // 파싱 실패 시 텍스트 그대로 summary에 저장
      resumeContent = {
        summary: text,
      };
    }

    // 5. 개인정보 추가 (제공된 경우)
    if (personalInfo) {
      resumeContent.personal = personalInfo;
    }

    // 6. 이력서 저장 (resumeId가 있으면 업데이트, 없으면 생성)
    let resume;
    if (resumeId) {
      console.log(`📝 기존 이력서 업데이트: ${resumeId}`);
      resume = await ResumeService.updateResume(resumeId, user.id, {
        content: resumeContent,
      });
    } else {
      const title = `${jobPosting.company || "회사"} - ${jobPosting.title} 지원`;
      console.log(`📝 새 이력서 생성: ${title}`);
      resume = await ResumeService.createResume(user.id, title, resumeContent);
    }

    // 7. 사용된 경험 ID 목록
    const usedExperienceIds = relevantExperiences.map((exp: any) => exp.id);

    return NextResponse.json({
      success: true,
      data: {
        resume,
        content: resumeContent,
        tokensUsed: usage.total_tokens,
        usedExperiences: usedExperienceIds,
        relevantExperiencesCount: relevantExperiences.length,
      },
      message: "맞춤형 이력서가 생성되었습니다",
    });
  } catch (error: any) {
    console.error("공고 기반 이력서 생성 오류:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
