import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/app/(server)/services/auth.service";
import { ResumeService } from "@/app/(server)/services/resume.service";

/**
 * GET /api/resumes/[id]
 * 이력서 상세 조회
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await AuthService.getCurrentUser();
    const { id } = await params;

    if (!user) {
      return NextResponse.json(
        { success: false, error: "인증이 필요합니다" },
        { status: 401 }
      );
    }

    const resume = await ResumeService.getResume(id, user.id);

    return NextResponse.json({
      success: true,
      data: resume,
    });
  } catch (error: any) {
    console.error("이력서 조회 오류:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/resumes/[id]
 * 이력서 업데이트
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await AuthService.getCurrentUser();
    const { id } = await params;

    if (!user) {
      return NextResponse.json(
        { success: false, error: "인증이 필요합니다" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { title, content } = body;

    const resume = await ResumeService.updateResume(id, user.id, {
      title,
      content,
    });

    return NextResponse.json({
      success: true,
      data: resume,
      message: "이력서가 업데이트되었습니다",
    });
  } catch (error: any) {
    console.error("이력서 업데이트 오류:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/resumes/[id]
 * 이력서 삭제
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await AuthService.getCurrentUser();
    const { id } = await params;

    if (!user) {
      return NextResponse.json(
        { success: false, error: "인증이 필요합니다" },
        { status: 401 }
      );
    }

    await ResumeService.deleteResume(id, user.id);

    return NextResponse.json({
      success: true,
      message: "이력서가 삭제되었습니다",
    });
  } catch (error: any) {
    console.error("이력서 삭제 오류:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
