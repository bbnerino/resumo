import { createClient } from "@/app/(server)/supabase/server";
import { UserRepository } from "../repositories/user.repository";

export class AuthService {
  /**
   * 회원가입
   */
  static async signup(email: string, password: string) {
    const supabase = await createClient();

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      throw new Error(error.message);
    }

    if (!data.user) {
      // 이메일 확인이 필요한 경우
      return {
        user: null,
        requiresEmailConfirmation: true,
      };
    }

    return {
      user: {
        id: data.user.id,
        email: data.user.email!,
        created_at: data.user.created_at,
      },
      requiresEmailConfirmation: false,
    };
  }

  /**
   * 로그인
   */
  static async login(email: string, password: string) {
    const supabase = await createClient();

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      throw new Error("이메일 또는 비밀번호가 올바르지 않습니다");
    }

    if (!data.user) {
      throw new Error("로그인에 실패했습니다");
    }

    return {
      user: {
        id: data.user.id,
        email: data.user.email!,
        created_at: data.user.created_at,
      },
      session: data.session,
    };
  }

  /**
   * 로그아웃
   */
  static async logout() {
    const supabase = await createClient();

    const { error } = await supabase.auth.signOut();

    if (error) {
      throw new Error(error.message);
    }

    return true;
  }

  /**
   * 현재 사용자 조회
   */
  static async getCurrentUser() {
    return await UserRepository.getCurrentUser();
  }

  /**
   * 세션 갱신
   */
  static async refreshSession() {
    const supabase = await createClient();

    const { data, error } = await supabase.auth.refreshSession();

    if (error) {
      throw new Error(error.message);
    }

    return data.session;
  }
}
