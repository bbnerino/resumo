import { ResumeRepository } from "../repositories/resume.repository";
import { GenerationRepository } from "../repositories/generation.repository";
import type { ResumeContent } from "@/types";

export class ResumeService {
  /**
   * 이력서 조회
   */
  static async getResume(resumeId: string, userId: string) {
    try {
      const resume = await ResumeRepository.findById(resumeId, userId);
      return resume;
    } catch (error: any) {
      throw new Error("이력서를 찾을 수 없습니다");
    }
  }

  /**
   * 사용자의 모든 이력서 조회
   */
  static async getAllResumes(userId: string) {
    try {
      const resumes = await ResumeRepository.findAllByUser(userId);
      return resumes;
    } catch (error: any) {
      throw new Error("이력서 목록을 불러오는데 실패했습니다");
    }
  }

  /**
   * 이력서 생성
   */
  static async createResume(
    userId: string,
    title: string,
    content?: ResumeContent
  ) {
    try {
      const resume = await ResumeRepository.create(userId, title, content);
      return resume;
    } catch (error: any) {
      throw new Error("이력서 생성에 실패했습니다");
    }
  }

  /**
   * 이력서 업데이트
   */
  static async updateResume(
    resumeId: string,
    userId: string,
    updates: {
      title?: string;
      content?: ResumeContent;
    }
  ) {
    try {
      const resume = await ResumeRepository.update(resumeId, userId, updates);
      return resume;
    } catch (error: any) {
      throw new Error("이력서 업데이트에 실패했습니다");
    }
  }

  /**
   * 이력서 삭제
   */
  static async deleteResume(resumeId: string, userId: string) {
    try {
      await ResumeRepository.delete(resumeId, userId);
      return true;
    } catch (error: any) {
      throw new Error("이력서 삭제에 실패했습니다");
    }
  }

  /**
   * 이력서 통계
   */
  static async getStats(userId: string) {
    try {
      const count = await ResumeRepository.countByUser(userId);
      return {
        totalResumes: count,
      };
    } catch (error: any) {
      throw new Error("통계를 불러오는데 실패했습니다");
    }
  }

  /**
   * 이력서 생성 이력 조회
   */
  static async getGenerationHistory(resumeId: string, userId: string) {
    try {
      // 먼저 이력서 소유권 확인
      await ResumeRepository.findById(resumeId, userId);

      const history = await GenerationRepository.findByResumeId(resumeId);
      return history;
    } catch (error: any) {
      throw new Error("생성 이력을 불러오는데 실패했습니다");
    }
  }
}
