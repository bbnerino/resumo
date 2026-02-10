import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/app/(server)/services/auth.service";
import { ExperienceService } from "@/app/(server)/services/experience.service";
import { ExperienceRepository } from "@/app/(server)/repositories/experience.repository";
import { EmbeddingService } from "@/app/(server)/services/embedding.service";

/**
 * GET /api/experiences
 * 사용자의 모든 경험 조회
 */
export async function GET(request: NextRequest) {
  try {
    const user = await AuthService.getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "인증이 필요합니다" },
        { status: 401 }
      );
    }

    const experiences = await ExperienceService.getAllExperiences(user.id);

    return NextResponse.json({
      success: true,
      data: experiences,
    });
  } catch (error: any) {
    console.error("경험 목록 조회 오류:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

/**
 * POST /api/experiences
 * 경험 직접 생성 (텍스트로)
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
    const { title, content, tags } = body;

    if (!title || !content) {
      return NextResponse.json(
        { success: false, error: "제목과 내용을 입력해주세요" },
        { status: 400 }
      );
    }

    if (content.length < 10) {
      return NextResponse.json(
        { success: false, error: "내용은 최소 10자 이상이어야 합니다" },
        { status: 400 }
      );
    }

    console.log(`📝 경험 직접 생성: ${title} by ${user.email}`);

    // 경험 생성
    const experience = await ExperienceRepository.create(
      user.id,
      title,
      `${title}.txt`, // 가상 파일명
      "txt",
      content,
      tags || []
    );

    // 임베딩 생성 (비동기)
    try {
      await EmbeddingService.createExperienceEmbeddings(
        experience.id,
        user.id,
        content,
        {
          title,
          file_name: `${title}.txt`,
          file_type: "txt",
        }
      );
    } catch (error) {
      console.error("임베딩 생성 실패:", error);
    }

    return NextResponse.json({
      success: true,
      data: experience,
      message: "경험이 생성되었습니다",
    });
  } catch (error: any) {
    console.error("경험 생성 오류:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
