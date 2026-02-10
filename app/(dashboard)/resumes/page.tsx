"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FileText, Plus, Search, Sparkles, Edit, Trash2, Download } from "lucide-react";
import { downloadResumeAsMarkdown } from "@/lib/utils/markdown";
import type { Resume } from "@/types";

export default function ResumesPage() {
  const router = useRouter();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    try {
      const response = await fetch("/api/resumes");
      const data = await response.json();

      if (data.success) {
        setResumes(data.data);
      }
    } catch (error) {
      console.error("이력서 목록 조회 실패:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredResumes = resumes.filter((resume) =>
    resume.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    resume.content?.summary?.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
      <div className="max-w-6xl mx-auto">
        {/* 헤더 */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">이력서</h1>
              <p className="text-gray-600 mt-2">
                생성한 이력서를 관리하고 새로운 이력서를 만들어보세요
              </p>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => router.push("/resumes/new")}>
                <Plus className="w-4 h-4 mr-2" />
                새 이력서
              </Button>
              <Button
                variant="outline"
                onClick={() => router.push("/resumes/create-from-job")}
              >
                <Sparkles className="w-4 h-4 mr-2" />
                공고 기반 생성
              </Button>
            </div>
          </div>

          {/* 검색 */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              type="text"
              placeholder="이력서 제목이나 내용으로 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* 이력서 목록 */}
        {filteredResumes.length === 0 ? (
          <Card>
            <CardContent className="py-12">
              <div className="text-center space-y-4">
                <div className="flex justify-center">
                  <FileText className="w-16 h-16 text-gray-300" />
                </div>
                <div>
                  <h3 className="text-lg font-medium text-gray-900">
                    {searchQuery
                      ? "검색 결과가 없습니다"
                      : "아직 생성한 이력서가 없습니다"}
                  </h3>
                  <p className="text-gray-600 mt-1">
                    {searchQuery
                      ? "다른 검색어를 시도해보세요"
                      : "첫 번째 이력서를 만들어보세요"}
                  </p>
                </div>
                {!searchQuery && (
                  <div className="flex gap-2 justify-center">
                    <Button onClick={() => router.push("/resumes/new")}>
                      <Plus className="w-4 h-4 mr-2" />
                      새 이력서 만들기
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => router.push("/resumes/create-from-job")}
                    >
                      <Sparkles className="w-4 h-4 mr-2" />
                      공고 기반 생성
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredResumes.map((resume) => (
              <Card
                key={resume.id}
                className="hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => router.push(`/resumes/${resume.id}`)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-xl mb-2">
                        {resume.title}
                      </CardTitle>
                      <CardDescription>
                        {new Date(resume.updated_at).toLocaleDateString("ko-KR")}
                      </CardDescription>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        downloadResumeAsMarkdown(resume);
                      }}
                      title="MD 다운로드"
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {/* 요약 */}
                  {resume.content?.summary && (
                    <p className="text-sm text-gray-600 line-clamp-3 mb-4">
                      {resume.content.summary}
                    </p>
                  )}

                  {/* 스킬 */}
                  {resume.content?.skills && resume.content.skills.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {resume.content.skills.slice(0, 3).map((skill, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full"
                        >
                          {skill}
                        </span>
                      ))}
                      {resume.content.skills.length > 3 && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                          +{resume.content.skills.length - 3}
                        </span>
                      )}
                    </div>
                  )}

                  {/* 통계 */}
                  <div className="flex gap-4 text-xs text-gray-500 pt-2 border-t">
                    {resume.content?.experience && (
                      <span>경력 {resume.content.experience.length}</span>
                    )}
                    {resume.content?.projects && (
                      <span>프로젝트 {resume.content.projects.length}</span>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* 통계 */}
        {resumes.length > 0 && (
          <div className="mt-8 p-4 bg-gray-50 rounded-lg">
            <div className="flex justify-between items-center text-sm text-gray-600">
              <span>총 {resumes.length}개의 이력서</span>
              {searchQuery && (
                <span>검색 결과: {filteredResumes.length}개</span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
