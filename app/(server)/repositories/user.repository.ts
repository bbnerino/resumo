import { createClient } from "@/app/(server)/supabase/server";
import type { User } from "@/types";

export class UserRepository {
  /**
   * 사용자 ID로 프로필 조회
   */
  static async findById(userId: string) {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * 이메일로 사용자 조회
   */
  static async findByEmail(email: string) {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("email", email)
      .single();

    if (error && error.code !== "PGRST116") throw error; // PGRST116 = not found
    return data;
  }

  /**
   * 프로필 생성
   */
  static async create(userId: string, email: string, fullName?: string) {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("profiles")
      .insert({
        id: userId,
        email,
        full_name: fullName,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * 프로필 업데이트
   */
  static async update(userId: string, updates: {
    full_name?: string;
    avatar_url?: string;
  }) {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("profiles")
      .update(updates)
      .eq("id", userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * 현재 인증된 사용자 가져오기
   */
  static async getCurrentUser() {
    const supabase = await createClient();

    const { data: { user }, error } = await supabase.auth.getUser();

    if (error || !user) return null;

    return {
      id: user.id,
      email: user.email!,
      created_at: user.created_at,
    } as User;
  }
}
