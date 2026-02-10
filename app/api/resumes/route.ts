import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/app/(server)/services/auth.service";
import { ResumeService } from "@/app/(server)/services/resume.service";

/**
 * GET /api/resumes
 * 사용자의 모든 이력서 조회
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

    const resumes = await ResumeService.getAllResumes(user.id);

    return NextResponse.json({
      success: true,
      data: resumes,
    });
  } catch (error: any) {
    console.error("이력서 목록 조회 오류:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

/**
 * POST /api/resumes
 * 새 이력서 생성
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
    const { title, content } = body;

    if (!title) {
      return NextResponse.json(
        { success: false, error: "제목을 입력해주세요" },
        { status: 400 }
      );
    }

    const resume = await ResumeService.createResume(user.id, title, content);

    return NextResponse.json({
      success: true,
      data: resume,
      message: "이력서가 생성되었습니다",
    });
  } catch (error: any) {
    console.error("이력서 생성 오류:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
