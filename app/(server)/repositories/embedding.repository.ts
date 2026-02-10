import { createClient } from "@/app/(server)/supabase/server";
import type { ExperienceEmbedding } from "@/types";

export class EmbeddingRepository {
  /**
   * 임베딩 생성
   */
  static async create(
    experienceId: string,
    userId: string,
    content: string,
    embedding: number[],
    metadata: Record<string, any> = {}
  ) {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("embeddings")
      .insert({
        experience_id: experienceId,
        user_id: userId,
        content,
        embedding,
        metadata,
      })
      .select()
      .single();

    if (error) throw error;
    return data as ExperienceEmbedding;
  }

  /**
   * 경험의 모든 임베딩 조회
   */
  static async findByExperienceId(experienceId: string) {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("embeddings")
      .select("*")
      .eq("experience_id", experienceId);

    if (error) throw error;
    return data as ExperienceEmbedding[];
  }

  /**
   * 벡터 유사도 검색
   */
  static async searchSimilar(
    userId: string,
    queryEmbedding: number[],
    matchThreshold: number = 0.7,
    matchCount: number = 5
  ) {
    const supabase = await createClient();

    console.log(`🔍 벡터 검색 실행:`, { userId, matchThreshold, matchCount });

    // Supabase의 match_embeddings 함수 사용
    const { data, error } = await supabase.rpc("match_embeddings", {
      query_embedding: queryEmbedding,
      match_threshold: matchThreshold,
      match_count: matchCount,
    });

    if (error) {
      console.error(`❌ RPC 호출 실패:`, error);
      throw error;
    }

    console.log(`✅ RPC 결과: ${data?.length || 0}개`);

    // match_embeddings 함수가 이미 user_id로 필터링하므로
    // metadata 필터링은 선택적 (디버깅용)
    const allResults = data || [];

    if (allResults.length > 0) {
      console.log(`첫 번째 결과 샘플:`, {
        id: allResults[0].id,
        similarity: allResults[0].similarity,
        hasMetadata: !!allResults[0].metadata,
        metadataKeys: allResults[0].metadata ? Object.keys(allResults[0].metadata) : [],
      });
    }

    // metadata.user_id가 있으면 추가 필터링, 없으면 RPC 결과 그대로 사용
    const userEmbeddings = allResults.filter((item: any) => {
      // metadata.user_id가 없으면 포함 (RPC가 이미 필터링함)
      if (!item.metadata?.user_id) return true;
      // metadata.user_id가 있으면 확인
      return item.metadata.user_id === userId;
    });

    console.log(`🔎 최종 결과: ${userEmbeddings.length}개 (필터 후)`);

    return userEmbeddings as Array<{
      id: string;
      content: string;
      similarity: number;
      metadata: Record<string, any>;
    }>;
  }

  /**
   * 경험의 임베딩 삭제
   */
  static async deleteByExperienceId(experienceId: string) {
    const supabase = await createClient();

    const { error } = await supabase
      .from("embeddings")
      .delete()
      .eq("experience_id", experienceId);

    if (error) throw error;
    return true;
  }

  /**
   * 사용자의 모든 임베딩 조회
   */
  static async findAllByUser(userId: string) {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("embeddings")
      .select("*")
      .eq("user_id", userId);

    if (error) throw error;
    return data as ExperienceEmbedding[];
  }
}
