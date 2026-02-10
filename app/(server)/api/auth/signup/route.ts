import { createClient } from "@/app/(server)/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();
    console.log("🔐 회원가입 시도:", email);

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: "이메일과 비밀번호를 입력해주세요" },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${request.headers.get('origin')}/auth/callback`,
        data: {
          email_confirm: true, // 개발 환경용
        }
      }
    });

    console.log("✅ Supabase 응답:", {
      user: data.user?.id,
      session: !!data.session,
      error: error?.message
    });

    if (error) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400 }
      );
    }

    // 이메일 확인이 필요한 경우 data.user가 null일 수 있음
    if (!data.user) {
      return NextResponse.json({
        success: true,
        data: null,
        message: "회원가입이 완료되었습니다. 이메일을 확인해주세요.",
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        user: {
          id: data.user.id,
          email: data.user.email,
          created_at: data.user.created_at,
        },
      },
      message: "회원가입이 완료되었습니다. 이메일을 확인해주세요.",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
