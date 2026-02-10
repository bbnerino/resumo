import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/app/(server)/services/auth.service";
import { ExperienceService } from "@/app/(server)/services/experience.service";

/**
 * POST /api/experiences/upload
 * MD/TXT 파일 업로드 및 임베딩 생성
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

    // FormData에서 파일 추출
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "파일을 선택해주세요" },
        { status: 400 }
      );
    }

    // 파일 형식 체크
    const fileName = file.name;
    const fileExt = fileName.split(".").pop()?.toLowerCase();

    if (fileExt !== "md" && fileExt !== "txt") {
      return NextResponse.json(
        {
          success: false,
          error: "MD 또는 TXT 파일만 업로드 가능합니다",
        },
        { status: 400 }
      );
    }

    console.log(`📤 파일 업로드 요청: ${fileName} by ${user.email}`);

    // 경험 생성 및 임베딩
    const experience = await ExperienceService.createExperience(
      user.id,
      file
    );

    return NextResponse.json({
      success: true,
      data: experience,
      message: "경험이 성공적으로 업로드되었습니다",
    });
  } catch (error: any) {
    console.error("파일 업로드 오류:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
