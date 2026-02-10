import OpenAI from "openai";
import { EmbeddingRepository } from "@/app/(server)/repositories/embedding.repository";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
});

export class EmbeddingService {
  /**
   * 텍스트를 청크로 분할
   * @param text 원본 텍스트
   * @param chunkSize 청크 크기 (기본 1000자)
   * @param overlap 중복 구간 (기본 200자)
   */
  static chunkText(
    text: string,
    chunkSize: number = 1000,
    overlap: number = 200
  ): string[] {
    const chunks: string[] = [];
    let startIndex = 0;

    while (startIndex < text.length) {
      const endIndex = Math.min(startIndex + chunkSize, text.length);
      const chunk = text.slice(startIndex, endIndex);

      // 빈 청크는 제외
      if (chunk.trim().length > 0) {
        chunks.push(chunk.trim());
      }

      // 다음 시작점 (중복 구간 고려)
      startIndex += chunkSize - overlap;

      // 마지막 청크인 경우 종료
      if (endIndex === text.length) break;
    }

    return chunks;
  }

  /**
   * OpenAI 임베딩 생성
   * text-embedding-3-small 모델 사용 (1536 차원)
   */
  static async createEmbedding(text: string): Promise<number[]> {
    try {
      const response = await openai.embeddings.create({
        model: "text-embedding-3-small",
        input: text,
        encoding_format: "float",
      });

      return response.data[0].embedding;
    } catch (error: any) {
      console.error("❌ OpenAI 임베딩 생성 실패:", error.message);
      throw new Error(`임베딩 생성 실패: ${error.message}`);
    }
  }

  /**
   * 경험 텍스트를 청크로 나누고 각 청크의 임베딩 생성 및 저장
   */
  static async createExperienceEmbeddings(
    experienceId: string,
    userId: string,
    content: string,
    metadata: Record<string, any> = {}
  ) {
    // 1. 텍스트를 청크로 분할
    const chunks = this.chunkText(content);

    console.log(`📝 텍스트를 ${chunks.length}개 청크로 분할했습니다.`);

    // 2. 각 청크에 대해 임베딩 생성 및 저장
    const embeddings = [];

    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];

      console.log(`🔄 청크 ${i + 1}/${chunks.length} 임베딩 생성 중...`);

      // 임베딩 생성
      const embedding = await this.createEmbedding(chunk);

      // DB에 저장
      const embeddingData = await EmbeddingRepository.create(
        experienceId,
        userId,
        chunk,
        embedding,
        {
          ...metadata,
          user_id: userId,
          experience_id: experienceId,
          chunk_index: i,
          total_chunks: chunks.length,
        }
      );

      embeddings.push(embeddingData);
    }

    console.log(`✅ 총 ${embeddings.length}개 임베딩 생성 완료`);

    return embeddings;
  }

  /**
   * 쿼리 텍스트의 임베딩 생성 및 유사한 경험 검색
   */
  static async searchSimilarExperiences(
    userId: string,
    query: string,
    matchThreshold: number = 0.3,
    matchCount: number = 10
  ) {
    console.log(`🔍 검색 쿼리: "${query.substring(0, 50)}..."`);

    // 1. 쿼리 임베딩 생성
    const queryEmbedding = await this.createEmbedding(query);

    // 2. 유사도 검색
    const results = await EmbeddingRepository.searchSimilar(
      userId,
      queryEmbedding,
      matchThreshold,
      matchCount
    );

    console.log(`✅ ${results.length}개의 유사한 경험을 찾았습니다.`);

    return results;
  }

  /**
   * 경험 삭제 시 관련 임베딩도 함께 삭제
   */
  static async deleteExperienceEmbeddings(experienceId: string) {
    console.log(`🗑️  경험 ID ${experienceId}의 임베딩 삭제 중...`);
    await EmbeddingRepository.deleteByExperienceId(experienceId);
    console.log(`✅ 임베딩 삭제 완료`);
  }
}
