import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/app/(server)/services/auth.service";
import { ExperienceService } from "@/app/(server)/services/experience.service";

/**
 * GET /api/experiences/[id]
 * 경험 상세 조회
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

    const experience = await ExperienceService.getExperience(id, user.id);

    return NextResponse.json({
      success: true,
      data: experience,
    });
  } catch (error: any) {
    console.error("경험 조회 오류:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/experiences/[id]
 * 경험 업데이트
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
    const { title, content, tags } = body;

    const experience = await ExperienceService.updateExperience(
      id,
      user.id,
      {
        title,
        content,
        tags,
      }
    );

    return NextResponse.json({
      success: true,
      data: experience,
      message: "경험이 업데이트되었습니다",
    });
  } catch (error: any) {
    console.error("경험 업데이트 오류:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/experiences/[id]
 * 경험 삭제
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

    await ExperienceService.deleteExperience(id, user.id);

    return NextResponse.json({
      success: true,
      message: "경험이 삭제되었습니다",
    });
  } catch (error: any) {
    console.error("경험 삭제 오류:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
