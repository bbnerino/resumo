"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles, ArrowLeft, CheckCircle2, FileText } from "lucide-react";
import type { JobPosting, ResumeContent } from "@/types";

export default function CreateResumeFromJobPage() {
  const router = useRouter();

  // 공고 정보
  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");
  const [description, setDescription] = useState("");
  const [requirements, setRequirements] = useState("");
  const [responsibilities, setResponsibilities] = useState("");

  // 생성 상태
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [generatedResume, setGeneratedResume] = useState<any>(null);
  const [usedExperiences, setUsedExperiences] = useState<number>(0);

  const handleGenerate = async () => {
    // 유효성 검사
    if (!jobTitle.trim() || !description.trim()) {
      setError("직무 제목과 공고 내용은 필수입니다");
      return;
    }

    setGenerating(true);
    setError("");
    setGeneratedResume(null);

    try {
      const jobPosting: JobPosting = {
        title: jobTitle.trim(),
        company: company.trim() || undefined,
        description: description.trim(),
        requirements: requirements
          .split("\n")
          .map((r) => r.trim())
          .filter((r) => r.length > 0),
        responsibilities: responsibilities
          .split("\n")
          .map((r) => r.trim())
          .filter((r) => r.length > 0),
      };

      console.log("🚀 이력서 생성 시작:", jobPosting);

      const response = await fetch("/api/generate/job-based", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobPosting }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "이력서 생성에 실패했습니다");
      }

      console.log("✅ 이력서 생성 완료:", data.data);

      setGeneratedResume(data.data);
      setUsedExperiences(data.data.relevantExperiencesCount || 0);
    } catch (err: any) {
      console.error("이력서 생성 실패:", err);
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveAndView = () => {
    if (generatedResume?.resume?.id) {
      router.push(`/resumes/${generatedResume.resume.id}`);
    }
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-5xl mx-auto">
        {/* 헤더 */}
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => router.push("/resumes")}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            이력서 목록
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">공고 기반 이력서 생성</h1>
          <p className="text-gray-600 mt-2">
            공고 정보를 입력하면 AI가 업로드한 경험을 바탕으로 맞춤형 이력서를
            생성합니다
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* 왼쪽: 공고 입력 폼 */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>공고 정보 입력</CardTitle>
                <CardDescription>
                  지원하려는 직무의 공고 정보를 입력하세요
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* 직무 제목 */}
                <div>
                  <Label htmlFor="jobTitle">
                    직무 제목 <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="jobTitle"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="예: 시니어 프론트엔드 개발자"
                    className="mt-2"
                  />
                </div>

                {/* 회사명 */}
                <div>
                  <Label htmlFor="company">회사명 (선택)</Label>
                  <Input
                    id="company"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="예: ABC 테크"
                    className="mt-2"
                  />
                </div>

                {/* 공고 내용 */}
                <div>
                  <Label htmlFor="description">
                    공고 내용 <span className="text-red-500">*</span>
                  </Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="공고의 전체 내용을 복사해서 붙여넣으세요..."
                    className="mt-2 min-h-[200px]"
                  />
                </div>

                {/* 필수 요구사항 */}
                <div>
                  <Label htmlFor="requirements">필수 요구사항 (선택)</Label>
                  <Textarea
                    id="requirements"
                    value={requirements}
                    onChange={(e) => setRequirements(e.target.value)}
                    placeholder="한 줄에 하나씩 입력하세요&#10;예:&#10;React 3년 이상 경험&#10;TypeScript 능숙"
                    className="mt-2 min-h-[100px]"
                  />
                </div>

                {/* 주요 업무 */}
                <div>
                  <Label htmlFor="responsibilities">주요 업무 (선택)</Label>
                  <Textarea
                    id="responsibilities"
                    value={responsibilities}
                    onChange={(e) => setResponsibilities(e.target.value)}
                    placeholder="한 줄에 하나씩 입력하세요&#10;예:&#10;웹 애플리케이션 개발&#10;성능 최적화"
                    className="mt-2 min-h-[100px]"
                  />
                </div>

                {/* 생성 버튼 */}
                <Button
                  onClick={handleGenerate}
                  disabled={generating}
                  className="w-full"
                  size="lg"
                >
                  {generating ? (
                    <>
                      <span className="animate-spin mr-2">⏳</span>
                      AI가 이력서를 작성하는 중...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      맞춤형 이력서 생성
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* 안내 */}
            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="pt-6">
                <h4 className="font-medium text-blue-900 mb-2">💡 팁</h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• 공고 내용을 최대한 자세히 입력할수록 더 정확한 이력서가 생성됩니다</li>
                  <li>• AI가 업로드한 경험 중 공고와 관련성이 높은 내용을 자동으로 선택합니다</li>
                  <li>• 필수 요구사항과 주요 업무를 명시하면 더 맞춤화된 결과를 얻을 수 있습니다</li>
                  <li>• 생성 후 수정이 가능하니 부담 없이 시도해보세요</li>
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* 오른쪽: 결과 표시 */}
          <div>
            {!generatedResume && !generating && !error && (
              <Card className="h-full flex items-center justify-center">
                <CardContent className="py-12 text-center">
                  <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600">
                    공고 정보를 입력하고 생성 버튼을 클릭하세요
                  </p>
                </CardContent>
              </Card>
            )}

            {generating && (
              <Card>
                <CardContent className="py-12 text-center">
                  <div className="animate-pulse space-y-4">
                    <Sparkles className="w-16 h-16 text-primary mx-auto" />
                    <div>
                      <h3 className="text-lg font-medium text-gray-900">
                        AI가 이력서를 작성하는 중입니다
                      </h3>
                      <p className="text-gray-600 mt-2">
                        업로드한 경험을 분석하고 공고에 맞는 이력서를 생성하고 있습니다...
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {error && (
              <Card className="border-red-200 bg-red-50">
                <CardContent className="py-12">
                  <div className="text-center space-y-4">
                    <div className="text-red-600">⚠️</div>
                    <div>
                      <h3 className="text-lg font-medium text-red-900">
                        오류가 발생했습니다
                      </h3>
                      <p className="text-red-700 mt-2">{error}</p>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => setError("")}
                      className="mt-4"
                    >
                      다시 시도
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {generatedResume && (
              <Card className="border-green-200">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                    <CardTitle className="text-green-900">생성 완료!</CardTitle>
                  </div>
                  <CardDescription>
                    {usedExperiences}개의 관련 경험을 활용하여 이력서를 생성했습니다
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* 요약 */}
                  {generatedResume.content?.summary && (
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">요약</h4>
                      <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded">
                        {generatedResume.content.summary}
                      </p>
                    </div>
                  )}

                  {/* 경험 */}
                  {generatedResume.content?.experience &&
                    generatedResume.content.experience.length > 0 && (
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">
                          경력 ({generatedResume.content.experience.length})
                        </h4>
                        <div className="space-y-2">
                          {generatedResume.content.experience.slice(0, 2).map((exp: any, idx: number) => (
                            <div
                              key={idx}
                              className="text-sm bg-gray-50 p-3 rounded"
                            >
                              <div className="font-medium text-gray-900">
                                {exp.position} @ {exp.company}
                              </div>
                              <div className="text-xs text-gray-600 mt-1">
                                {exp.startDate} - {exp.endDate || "현재"}
                              </div>
                            </div>
                          ))}
                          {generatedResume.content.experience.length > 2 && (
                            <p className="text-xs text-gray-500">
                              +{generatedResume.content.experience.length - 2}개 더
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                  {/* 스킬 */}
                  {generatedResume.content?.skills &&
                    generatedResume.content.skills.length > 0 && (
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">기술 스택</h4>
                        <div className="flex flex-wrap gap-2">
                          {generatedResume.content.skills.slice(0, 10).map((skill: string, idx: number) => (
                            <span
                              key={idx}
                              className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full"
                            >
                              {skill}
                            </span>
                          ))}
                          {generatedResume.content.skills.length > 10 && (
                            <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                              +{generatedResume.content.skills.length - 10}
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                  {/* 토큰 사용량 */}
                  {generatedResume.tokensUsed && (
                    <div className="text-xs text-gray-500 pt-2 border-t">
                      토큰 사용: {generatedResume.tokensUsed.toLocaleString()}
                    </div>
                  )}

                  {/* 액션 버튼 */}
                  <div className="pt-4 space-y-2">
                    <Button onClick={handleSaveAndView} className="w-full">
                      <FileText className="w-4 h-4 mr-2" />
                      이력서 상세 보기
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setGeneratedResume(null);
                        setError("");
                      }}
                      className="w-full"
                    >
                      새로 생성하기
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
