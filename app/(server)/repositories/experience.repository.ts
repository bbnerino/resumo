import { createClient } from "@/app/(server)/supabase/server";
import type { Experience } from "@/types";

export class ExperienceRepository {
  /**
   * 경험 ID로 조회
   */
  static async findById(experienceId: string, userId: string) {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("experiences")
      .select("*")
      .eq("id", experienceId)
      .eq("user_id", userId)
      .single();

    if (error) throw error;
    return data as Experience;
  }

  /**
   * 사용자의 모든 경험 조회
   */
  static async findAllByUser(userId: string) {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("experiences")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data as Experience[];
  }

  /**
   * 경험 생성
   */
  static async create(
    userId: string,
    title: string,
    fileName: string,
    fileType: string,
    content: string,
    tags: string[] = []
  ) {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("experiences")
      .insert({
        user_id: userId,
        title,
        file_name: fileName,
        file_type: fileType,
        content,
        tags,
      })
      .select()
      .single();

    if (error) throw error;
    return data as Experience;
  }

  /**
   * 경험 업데이트
   */
  static async update(
    experienceId: string,
    userId: string,
    updates: {
      title?: string;
      content?: string;
      tags?: string[];
    }
  ) {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("experiences")
      .update(updates)
      .eq("id", experienceId)
      .eq("user_id", userId)
      .select()
      .single();

    if (error) throw error;
    return data as Experience;
  }

  /**
   * 경험 삭제
   */
  static async delete(experienceId: string, userId: string) {
    const supabase = await createClient();

    const { error } = await supabase
      .from("experiences")
      .delete()
      .eq("id", experienceId)
      .eq("user_id", userId);

    if (error) throw error;
    return true;
  }

  /**
   * 태그로 검색
   */
  static async findByTags(userId: string, tags: string[]) {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("experiences")
      .select("*")
      .eq("user_id", userId)
      .overlaps("tags", tags)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data as Experience[];
  }
}
