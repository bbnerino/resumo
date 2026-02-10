import { ExperienceRepository } from "@/app/(server)/repositories/experience.repository";
import { EmbeddingService } from "@/app/(server)/services/embedding.service";
import type { Experience } from "@/types";

export class ExperienceService {
  /**
   * 파일 내용 파싱 (MD, TXT)
   */
  static parseFileContent(fileName: string, content: string): string {
    const fileType = fileName.split(".").pop()?.toLowerCase();

    if (fileType === "md" || fileType === "txt") {
      // Markdown 또는 텍스트 파일은 그대로 반환
      return content.trim();
    }

    throw new Error("지원하지 않는 파일 형식입니다. MD 또는 TXT 파일만 업로드 가능합니다.");
  }

  /**
   * 경험 생성 (파일 업로드)
   */
  static async createExperience(
    userId: string,
    file: File
  ): Promise<Experience> {
    const fileName = file.name;
    const fileType = fileName.split(".").pop()?.toLowerCase() || "txt";

    // 파일 크기 체크 (10MB 제한)
    if (file.size > 10 * 1024 * 1024) {
      throw new Error("파일 크기는 10MB 이하여야 합니다.");
    }

    // 파일 내용 읽기
    const content = await file.text();
    const parsedContent = this.parseFileContent(fileName, content);

    if (!parsedContent || parsedContent.length < 10) {
      throw new Error("파일 내용이 너무 짧습니다. 최소 10자 이상이어야 합니다.");
    }

    // 제목은 파일명에서 추출 (확장자 제거)
    const title = fileName.replace(/\.(md|txt)$/i, "");

    console.log(`📄 파일 업로드: ${fileName} (${parsedContent.length}자)`);

    // 1. Experience 생성
    const experience = await ExperienceRepository.create(
      userId,
      title,
      fileName,
      fileType,
      parsedContent,
      [] // 태그는 나중에 자동 추출 가능
    );

    console.log(`✅ Experience 생성 완료: ${experience.id}`);

    // 2. 임베딩 생성 (비동기로 진행)
    try {
      await EmbeddingService.createExperienceEmbeddings(
        experience.id,
        userId,
        parsedContent,
        {
          title,
          file_name: fileName,
          file_type: fileType,
        }
      );
      console.log(`✅ 임베딩 생성 완료: ${experience.id}`);
    } catch (error) {
      console.error("임베딩 생성 실패:", error);
      // 임베딩 실패해도 경험은 저장됨
    }

    return experience;
  }

  /**
   * 사용자의 모든 경험 조회
   */
  static async getAllExperiences(userId: string): Promise<Experience[]> {
    return await ExperienceRepository.findAllByUser(userId);
  }

  /**
   * 경험 상세 조회
   */
  static async getExperience(
    experienceId: string,
    userId: string
  ): Promise<Experience> {
    return await ExperienceRepository.findById(experienceId, userId);
  }

  /**
   * 경험 업데이트
   */
  static async updateExperience(
    experienceId: string,
    userId: string,
    updates: {
      title?: string;
      content?: string;
      tags?: string[];
    }
  ): Promise<Experience> {
    // 기존 경험 확인
    const existing = await ExperienceRepository.findById(experienceId, userId);

    // 업데이트
    const updated = await ExperienceRepository.update(
      experienceId,
      userId,
      updates
    );

    // content가 변경된 경우 임베딩 재생성
    if (updates.content && updates.content !== existing.content) {
      console.log(`🔄 content 변경 감지 - 임베딩 재생성 시작`);

      try {
        // 기존 임베딩 삭제
        await EmbeddingService.deleteExperienceEmbeddings(experienceId);

        // 새 임베딩 생성
        await EmbeddingService.createExperienceEmbeddings(
          experienceId,
          userId,
          updates.content,
          {
            title: updates.title || existing.title,
            file_name: existing.file_name,
            file_type: existing.file_type,
          }
        );

        console.log(`✅ 임베딩 재생성 완료`);
      } catch (error) {
        console.error("임베딩 재생성 실패:", error);
      }
    }

    return updated;
  }

  /**
   * 경험 삭제
   */
  static async deleteExperience(
    experienceId: string,
    userId: string
  ): Promise<boolean> {
    // 경험 확인
    await ExperienceRepository.findById(experienceId, userId);

    // 임베딩 삭제 (CASCADE로 자동 삭제되지만 명시적으로 호출)
    try {
      await EmbeddingService.deleteExperienceEmbeddings(experienceId);
    } catch (error) {
      console.error("임베딩 삭제 실패:", error);
    }

    // 경험 삭제
    await ExperienceRepository.delete(experienceId, userId);

    console.log(`✅ 경험 삭제 완료: ${experienceId}`);
    return true;
  }

  /**
   * 태그로 경험 검색
   */
  static async searchByTags(
    userId: string,
    tags: string[]
  ): Promise<Experience[]> {
    return await ExperienceRepository.findByTags(userId, tags);
  }

  /**
   * 공고 기반 관련 경험 검색
   */
  static async findRelevantExperiences(
    userId: string,
    jobDescription: string,
    maxResults: number = 10
  ) {
    console.log(`🔍 공고 기반 관련 경험 검색 시작...`);
    console.log(`📝 검색 쿼리: "${jobDescription.substring(0, 100)}..."`);
    console.log(`👤 User ID: ${userId}`);

    // 공고문으로 유사한 경험 검색
    const results = await EmbeddingService.searchSimilarExperiences(
      userId,
      jobDescription,
      0.2, // threshold를 더 낮춰서 더 많은 결과 확보
      maxResults * 2 // 청크 수를 많이 가져와서 경험별로 그룹화
    );

    console.log(`🔎 벡터 검색 결과: ${results.length}개 청크`);
    if (results.length > 0) {
      console.log(`첫 번째 결과:`, {
        similarity: results[0].similarity,
        metadata: results[0].metadata,
      });
    }

    // Experience ID별로 그룹화 (같은 경험의 여러 청크를 하나로 묶음)
    const experienceMap = new Map<
      string,
      {
        experience_id: string;
        chunks: Array<{ content: string; similarity: number }>;
        max_similarity: number;
      }
    >();

    for (const result of results) {
      const expId = result.metadata.experience_id || result.id;

      if (!experienceMap.has(expId)) {
        experienceMap.set(expId, {
          experience_id: expId,
          chunks: [],
          max_similarity: 0,
        });
      }

      const expData = experienceMap.get(expId)!;
      expData.chunks.push({
        content: result.content,
        similarity: result.similarity,
      });
      expData.max_similarity = Math.max(
        expData.max_similarity,
        result.similarity
      );
    }

    // 유사도 순으로 정렬
    const sortedExperiences = Array.from(experienceMap.values()).sort(
      (a, b) => b.max_similarity - a.max_similarity
    );

    console.log(`✅ ${sortedExperiences.length}개의 관련 경험을 찾았습니다.`);

    // 실제 Experience 데이터 가져오기
    const experiences = await Promise.all(
      sortedExperiences.map(async (item) => {
        try {
          const exp = await ExperienceRepository.findById(
            item.experience_id,
            userId
          );
          return {
            ...exp,
            relevance_score: item.max_similarity,
            matched_chunks: item.chunks,
          };
        } catch (error) {
          console.error(`경험 조회 실패: ${item.experience_id}`, error);
          return null;
        }
      })
    );

    // null 제거
    return experiences.filter((exp) => exp !== null);
  }
}
