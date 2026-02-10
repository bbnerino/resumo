import { createClient } from "@/app/(server)/supabase/server";
import type { Resume, ResumeContent } from "@/types";

export class ResumeRepository {
  /**
   * 이력서 ID로 조회
   */
  static async findById(resumeId: string, userId: string) {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("resumes")
      .select("*")
      .eq("id", resumeId)
      .eq("user_id", userId)
      .single();

    if (error) throw error;
    return data as Resume;
  }

  /**
   * 사용자의 모든 이력서 조회
   */
  static async findAllByUser(userId: string) {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("resumes")
      .select("*")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false });

    if (error) throw error;
    return data as Resume[];
  }

  /**
   * 이력서 생성
   */
  static async create(
    userId: string,
    title: string,
    content: ResumeContent = {}
  ) {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("resumes")
      .insert({
        user_id: userId,
        title,
        content,
      })
      .select()
      .single();

    if (error) throw error;
    return data as Resume;
  }

  /**
   * 이력서 업데이트
   */
  static async update(
    resumeId: string,
    userId: string,
    updates: {
      title?: string;
      content?: ResumeContent;
    }
  ) {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("resumes")
      .update(updates)
      .eq("id", resumeId)
      .eq("user_id", userId)
      .select()
      .single();

    if (error) throw error;
    return data as Resume;
  }

  /**
   * 이력서 삭제
   */
  static async delete(resumeId: string, userId: string) {
    const supabase = await createClient();

    const { error } = await supabase
      .from("resumes")
      .delete()
      .eq("id", resumeId)
      .eq("user_id", userId);

    if (error) throw error;
    return true;
  }

  /**
   * 이력서 개수 조회
   */
  static async countByUser(userId: string) {
    const supabase = await createClient();

    const { count, error } = await supabase
      .from("resumes")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId);

    if (error) throw error;
    return count || 0;
  }
}
