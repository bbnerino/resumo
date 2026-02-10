"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Save, Trash2, Edit, Eye, Download } from "lucide-react";
import { downloadResumeAsMarkdown } from "@/lib/utils/markdown";
import type { Resume, ResumeContent } from "@/types";

export default function ResumeDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [resume, setResume] = useState<Resume | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [editMode, setEditMode] = useState(false);

  // 편집 가능한 필드
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [skills, setSkills] = useState("");

  useEffect(() => {
    if (id) {
      fetchResume();
    }
  }, [id]);

  const fetchResume = async () => {
    try {
      const response = await fetch(`/api/resumes/${id}`);
      const data = await response.json();

      if (data.success) {
        setResume(data.data);
        setTitle(data.data.title);
        setSummary(data.data.content?.summary || "");
        setSkills(data.data.content?.skills?.join(", ") || "");
      }
    } catch (error) {
      console.error("이력서 조회 실패:", error);
      alert("이력서를 불러오는데 실패했습니다");
      router.push("/resumes");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      alert("제목을 입력해주세요");
      return;
    }

    setSaving(true);

    try {
      const updatedContent: ResumeContent = {
        ...resume?.content,
        summary: summary.trim() || undefined,
        skills: skills
          .split(",")
          .map((s) => s.trim())
          .filter((s) => s.length > 0),
      };

      const response = await fetch(`/api/resumes/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          content: updatedContent,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setResume(data.data);
        setEditMode(false);
        alert("저장되었습니다");
      } else {
        alert(data.error || "저장에 실패했습니다");
      }
    } catch (error) {
      console.error("저장 실패:", error);
      alert("저장에 실패했습니다");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("정말 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.")) {
      return;
    }

    setDeleting(true);

    try {
      const response = await fetch(`/api/resumes/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (data.success) {
        alert("삭제되었습니다");
        router.push("/resumes");
      } else {
        alert(data.error || "삭제에 실패했습니다");
      }
    } catch (error) {
      console.error("삭제 실패:", error);
      alert("삭제에 실패했습니다");
    } finally {
      setDeleting(false);
    }
  };

  const handleDownload = () => {
    if (resume) {
      downloadResumeAsMarkdown(resume);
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

  if (!resume) {
    return (
      <div className="container mx-auto py-8 px-4">
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">이력서를 찾을 수 없습니다</div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* 헤더 */}
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => router.push("/resumes")}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            목록으로
          </Button>
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {editMode ? "이력서 편집" : "이력서 상세"}
              </h1>
              <p className="text-gray-600 mt-2">
                {editMode
                  ? "이력서 내용을 수정하고 저장하세요"
                  : "이력서 내용을 확인하세요"}
              </p>
            </div>
            {!editMode && (
              <div className="flex gap-2">
                <Button variant="outline" onClick={handleDownload}>
                  <Download className="w-4 h-4 mr-2" />
                  MD 다운로드
                </Button>
                <Button onClick={() => setEditMode(true)}>
                  <Edit className="w-4 h-4 mr-2" />
                  편집
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* 정보 카드 */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-sm font-medium text-gray-600">
                  생성일
                </CardTitle>
                <p className="text-lg font-semibold text-gray-900 mt-1">
                  {new Date(resume.created_at).toLocaleDateString("ko-KR")}
                </p>
              </div>
              <div>
                <CardTitle className="text-sm font-medium text-gray-600">
                  마지막 수정
                </CardTitle>
                <p className="text-lg font-semibold text-gray-900 mt-1">
                  {new Date(resume.updated_at).toLocaleDateString("ko-KR")}
                </p>
              </div>
            </div>
          </CardHeader>
        </Card>

        {editMode ? (
          /* 편집 모드 */
          <div className="space-y-6">
            {/* 제목 */}
            <Card>
              <CardHeader>
                <CardTitle>제목</CardTitle>
              </CardHeader>
              <CardContent>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="이력서 제목"
                />
              </CardContent>
            </Card>

            {/* 요약 */}
            <Card>
              <CardHeader>
                <CardTitle>요약</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="자기소개 요약..."
                  className="min-h-[150px]"
                />
              </CardContent>
            </Card>

            {/* 스킬 */}
            <Card>
              <CardHeader>
                <CardTitle>기술 스택</CardTitle>
                <CardDescription>
                  쉼표(,)로 구분하여 입력하세요
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Input
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  placeholder="React, TypeScript, Node.js"
                />
              </CardContent>
            </Card>

            {/* 버튼 */}
            <div className="flex gap-3">
              <Button
                onClick={handleSave}
                disabled={saving}
                className="flex-1"
              >
                {saving ? (
                  <>
                    <span className="animate-spin mr-2">⏳</span>
                    저장 중...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    저장
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setEditMode(false);
                  setTitle(resume.title);
                  setSummary(resume.content?.summary || "");
                  setSkills(resume.content?.skills?.join(", ") || "");
                }}
                disabled={saving}
              >
                취소
              </Button>
              <Button
                variant="destructive"
                onClick={handleDelete}
                disabled={saving || deleting}
              >
                {deleting ? (
                  <>
                    <span className="animate-spin mr-2">⏳</span>
                    삭제 중...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4 mr-2" />
                    삭제
                  </>
                )}
              </Button>
            </div>
          </div>
        ) : (
          /* 보기 모드 */
          <div className="space-y-6">
            {/* 제목 */}
            <Card>
              <CardHeader>
                <CardTitle>{resume.title}</CardTitle>
              </CardHeader>
            </Card>

            {/* 개인 정보 */}
            {resume.content?.personal && (
              <Card>
                <CardHeader>
                  <CardTitle>개인 정보</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {resume.content.personal.name && (
                    <div>
                      <span className="font-medium">이름:</span>{" "}
                      {resume.content.personal.name}
                    </div>
                  )}
                  {resume.content.personal.email && (
                    <div>
                      <span className="font-medium">이메일:</span>{" "}
                      {resume.content.personal.email}
                    </div>
                  )}
                  {resume.content.personal.phone && (
                    <div>
                      <span className="font-medium">전화:</span>{" "}
                      {resume.content.personal.phone}
                    </div>
                  )}
                  {resume.content.personal.location && (
                    <div>
                      <span className="font-medium">위치:</span>{" "}
                      {resume.content.personal.location}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* 요약 */}
            {resume.content?.summary && (
              <Card>
                <CardHeader>
                  <CardTitle>요약</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 whitespace-pre-wrap">
                    {resume.content.summary}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* 스킬 */}
            {resume.content?.skills && resume.content.skills.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>기술 스택</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {resume.content.skills.map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* 경력 */}
            {resume.content?.experience && resume.content.experience.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>경력</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {resume.content.experience.map((exp, idx) => (
                    <div key={idx} className="border-l-2 border-primary pl-4">
                      <h4 className="font-semibold text-gray-900">
                        {exp.position} @ {exp.company}
                      </h4>
                      <p className="text-sm text-gray-600 mt-1">
                        {exp.startDate} - {exp.endDate || "현재"}
                        {exp.location && ` · ${exp.location}`}
                      </p>
                      <p className="text-gray-700 mt-2">{exp.description}</p>
                      {exp.achievements && exp.achievements.length > 0 && (
                        <ul className="list-disc list-inside mt-2 space-y-1">
                          {exp.achievements.map((achievement, i) => (
                            <li key={i} className="text-sm text-gray-600">
                              {achievement}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* 프로젝트 */}
            {resume.content?.projects && resume.content.projects.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>프로젝트</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {resume.content.projects.map((project, idx) => (
                    <div key={idx}>
                      <h4 className="font-semibold text-gray-900">
                        {project.name}
                      </h4>
                      <p className="text-gray-700 mt-1">{project.description}</p>
                      {project.technologies && project.technologies.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {project.technologies.map((tech, i) => (
                            <span
                              key={i}
                              className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* 액션 버튼 */}
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setEditMode(true)}
                className="flex-1"
              >
                <Edit className="w-4 h-4 mr-2" />
                편집
              </Button>
              <Button
                variant="destructive"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? (
                  <>
                    <span className="animate-spin mr-2">⏳</span>
                    삭제 중...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4 mr-2" />
                    삭제
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
