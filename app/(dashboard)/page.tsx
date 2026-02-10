"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Upload, Sparkles, FolderOpen, PlusCircle } from "lucide-react";
import type { Resume, Experience } from "@/types";

export default function DashboardPage() {
  const router = useRouter();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [resumesRes, experiencesRes] = await Promise.all([
        fetch("/api/resumes"),
        fetch("/api/experiences"),
      ]);

      const resumesData = await resumesRes.json();
      const experiencesData = await experiencesRes.json();

      if (resumesData.success) setResumes(resumesData.data);
      if (experiencesData.success) setExperiences(experiencesData.data);
    } catch (error) {
      console.error("데이터 로드 실패:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto py-8 px-4">
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">로딩 중...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* 헤더 */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900">대시보드</h1>
          <p className="text-gray-600 mt-2">
            AI 기반 이력서 생성 서비스에 오신 것을 환영합니다
          </p>
        </div>

        {/* 통계 카드 */}
        <div className="grid gap-6 md:grid-cols-3 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                총 이력서
              </CardTitle>
              <FileText className="w-4 h-4 text-gray-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">
                {resumes.length}
              </div>
              <p className="text-xs text-gray-600 mt-1">
                생성된 이력서 개수
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                업로드한 경험
              </CardTitle>
              <FolderOpen className="w-4 h-4 text-gray-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">
                {experiences.length}
              </div>
              <p className="text-xs text-gray-600 mt-1">
                저장된 프로젝트 경험
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                최근 활동
              </CardTitle>
              <Sparkles className="w-4 h-4 text-gray-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">
                {resumes.length + experiences.length}
              </div>
              <p className="text-xs text-gray-600 mt-1">
                총 활동 수
              </p>
            </CardContent>
          </Card>
        </div>

        {/* 빠른 시작 */}
        <div className="grid gap-6 md:grid-cols-2 mb-8">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-primary/10 rounded-lg">
                  <Upload className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <CardTitle>경험 업로드</CardTitle>
                  <CardDescription>
                    프로젝트 경험을 MD/TXT 파일로 업로드하세요
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() => router.push("/experiences/upload")}
                className="w-full"
              >
                <Upload className="w-4 h-4 mr-2" />
                경험 업로드하기
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-primary/10 rounded-lg">
                  <Sparkles className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <CardTitle>공고 기반 이력서 생성</CardTitle>
                  <CardDescription>
                    공고에 맞춰 AI가 맞춤형 이력서를 생성합니다
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() => router.push("/resumes/create-from-job")}
                className="w-full"
                disabled={experiences.length === 0}
              >
                <Sparkles className="w-4 h-4 mr-2" />
                이력서 생성하기
              </Button>
              {experiences.length === 0 && (
                <p className="text-xs text-gray-500 mt-2 text-center">
                  먼저 경험을 업로드해주세요
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* 최근 이력서 */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-gray-900">최근 이력서</h2>
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push("/resumes")}
            >
              전체 보기
            </Button>
          </div>

          {resumes.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  아직 생성한 이력서가 없습니다
                </h3>
                <p className="text-gray-600 mb-4">
                  첫 번째 이력서를 만들어보세요
                </p>
                <Button onClick={() => router.push("/resumes/new")}>
                  <PlusCircle className="w-4 h-4 mr-2" />
                  새 이력서 만들기
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {resumes.slice(0, 3).map((resume) => (
                <Card
                  key={resume.id}
                  className="hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => router.push(`/resumes/${resume.id}`)}
                >
                  <CardHeader>
                    <CardTitle className="text-lg">{resume.title}</CardTitle>
                    <CardDescription>
                      {new Date(resume.updated_at).toLocaleDateString("ko-KR")}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-sm text-gray-600">
                      {resume.content?.summary
                        ? `${resume.content.summary.substring(0, 100)}...`
                        : "내용 없음"}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* 최근 경험 */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-gray-900">최근 경험</h2>
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push("/experiences")}
            >
              전체 보기
            </Button>
          </div>

          {experiences.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <FolderOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  아직 업로드한 경험이 없습니다
                </h3>
                <p className="text-gray-600 mb-4">
                  프로젝트 경험을 업로드하여 시작하세요
                </p>
                <Button onClick={() => router.push("/experiences/upload")}>
                  <Upload className="w-4 h-4 mr-2" />
                  경험 업로드하기
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {experiences.slice(0, 3).map((experience) => (
                <Card
                  key={experience.id}
                  className="hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => router.push(`/experiences/${experience.id}`)}
                >
                  <CardHeader>
                    <CardTitle className="text-lg">{experience.title}</CardTitle>
                    <CardDescription>
                      {new Date(experience.created_at).toLocaleDateString("ko-KR")}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-sm text-gray-600 line-clamp-2">
                      {experience.content}
                    </div>
                    {experience.tags && experience.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {experience.tags.slice(0, 3).map((tag, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* 안내 */}
        {experiences.length === 0 && resumes.length === 0 && (
          <Card className="mt-8 bg-blue-50 border-blue-200">
            <CardContent className="pt-6">
              <h4 className="font-medium text-blue-900 mb-2">🚀 시작하기</h4>
              <ol className="text-sm text-blue-800 space-y-2 list-decimal list-inside">
                <li>프로젝트 경험을 MD 또는 TXT 파일로 업로드하세요</li>
                <li>지원하려는 공고 정보를 입력하세요</li>
                <li>AI가 공고에 맞는 맞춤형 이력서를 자동으로 생성합니다</li>
                <li>생성된 이력서를 검토하고 필요시 수정하세요</li>
              </ol>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
