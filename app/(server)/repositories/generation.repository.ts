import { createClient } from "@/app/(server)/supabase/server";
import type { Generation } from "@/types";

export class GenerationRepository {
  /**
   * 생성 이력 저장
   */
  static async create(
    resumeId: string,
    prompt: string,
    response: string,
    model: string = "claude-sonnet-4.5",
    tokensUsed?: number
  ) {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("generations")
      .insert({
        resume_id: resumeId,
        prompt,
        response,
        model,
        tokens_used: tokensUsed,
      })
      .select()
      .single();

    if (error) throw error;
    return data as Generation;
  }

  /**
   * 이력서의 생성 이력 조회
   */
  static async findByResumeId(resumeId: string) {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("generations")
      .select("*")
      .eq("resume_id", resumeId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data as Generation[];
  }

  /**
   * 최근 생성 이력 조회
   */
  static async findRecent(resumeId: string, limit: number = 10) {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("generations")
      .select("*")
      .eq("resume_id", resumeId)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data as Generation[];
  }
}
