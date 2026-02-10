"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Upload, FileText, Trash2, Edit, Search, Plus } from "lucide-react";
import type { Experience } from "@/types";

export default function ExperiencesPage() {
  const router = useRouter();
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    fetchExperiences();
  }, []);

  const fetchExperiences = async () => {
    try {
      const response = await fetch("/api/experiences");
      const data = await response.json();

      if (data.success) {
        setExperiences(data.data);
      }
    } catch (error) {
      console.error("경험 목록 조회 실패:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("정말 삭제하시겠습니까?")) return;

    setDeleting(id);

    try {
      const response = await fetch(`/api/experiences/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (data.success) {
        setExperiences((prev) => prev.filter((exp) => exp.id !== id));
      } else {
        alert(data.error || "삭제에 실패했습니다");
      }
    } catch (error) {
      console.error("삭제 실패:", error);
      alert("삭제에 실패했습니다");
    } finally {
      setDeleting(null);
    }
  };

  const filteredExperiences = experiences.filter((exp) =>
    exp.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    exp.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    exp.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()))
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
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">내 경험</h1>
            <p className="text-gray-600 mt-2">
              업로드한 프로젝트 경험과 업무 내역을 관리하세요
            </p>
          </div>
          <Button onClick={() => router.push("/experiences/upload")}>
            <Plus className="w-4 h-4 mr-2" />
            경험 업로드
          </Button>
        </div>

        {/* 검색 */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              type="text"
              placeholder="제목, 내용, 태그로 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* 경험 목록 */}
        {filteredExperiences.length === 0 ? (
          <Card>
            <CardContent className="py-12">
              <div className="text-center space-y-4">
                <div className="flex justify-center">
                  <FileText className="w-16 h-16 text-gray-300" />
                </div>
                <div>
                  <h3 className="text-lg font-medium text-gray-900">
                    {searchQuery ? "검색 결과가 없습니다" : "아직 업로드한 경험이 없습니다"}
                  </h3>
                  <p className="text-gray-600 mt-1">
                    {searchQuery
                      ? "다른 검색어를 시도해보세요"
                      : "첫 번째 경험을 업로드하여 시작하세요"}
                  </p>
                </div>
                {!searchQuery && (
                  <Button onClick={() => router.push("/experiences/upload")}>
                    <Upload className="w-4 h-4 mr-2" />
                    경험 업로드
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredExperiences.map((experience) => (
              <Card
                key={experience.id}
                className="hover:shadow-lg transition-shadow cursor-pointer"
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-xl mb-2">
                        {experience.title}
                      </CardTitle>
                      <CardDescription className="flex items-center gap-2">
                        <FileText className="w-4 h-4" />
                        {experience.file_name}
                      </CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => router.push(`/experiences/${experience.id}`)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(experience.id)}
                        disabled={deleting === experience.id}
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 line-clamp-3 mb-4">
                    {experience.content}
                  </p>

                  {/* 태그 */}
                  {experience.tags && experience.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {experience.tags.map((tag, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* 날짜 */}
                  <div className="text-xs text-gray-400 mt-4">
                    {new Date(experience.created_at).toLocaleDateString("ko-KR")}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* 통계 */}
        {experiences.length > 0 && (
          <div className="mt-8 p-4 bg-gray-50 rounded-lg">
            <div className="flex justify-between items-center text-sm text-gray-600">
              <span>총 {experiences.length}개의 경험</span>
              {searchQuery && (
                <span>검색 결과: {filteredExperiences.length}개</span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
