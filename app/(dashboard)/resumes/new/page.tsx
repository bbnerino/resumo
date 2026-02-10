"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Save, Sparkles } from "lucide-react";
import type { ResumeContent, PersonalInfo } from "@/types";

export default function NewResumePage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [ragGenerating, setRagGenerating] = useState(false);

  // 기본 정보
  const [title, setTitle] = useState("");

  // 개인 정보
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [website, setWebsite] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [github, setGithub] = useState("");

  // 요약
  const [summary, setSummary] = useState("");

  // 스킬
  const [skills, setSkills] = useState("");

  // RAG 프롬프트
  const [ragPrompt, setRagPrompt] = useState("");

  const handleSave = async () => {
    if (!title.trim()) {
      alert("이력서 제목을 입력해주세요");
      return;
    }

    setSaving(true);

    try {
      const personalInfo: PersonalInfo = {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        location: location.trim() || undefined,
        website: website.trim() || undefined,
        linkedin: linkedin.trim() || undefined,
        github: github.trim() || undefined,
      };

      const content: ResumeContent = {
        personal: personalInfo,
        summary: summary.trim() || undefined,
        skills: skills
          .split(",")
          .map((s) => s.trim())
          .filter((s) => s.length > 0),
      };

      const response = await fetch("/api/resumes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          content,
        }),
      });

      const data = await response.json();

      if (data.success) {
        router.push(`/resumes/${data.data.id}`);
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

  const handleAIGenerate = async () => {
    if (!summary.trim()) {
      alert("먼저 요약을 입력해주세요. AI가 이를 바탕으로 더 나은 요약을 생성합니다.");
      return;
    }

    setGenerating(true);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: `다음 요약을 더 전문적이고 임팩트있게 개선해주세요:\n\n${summary}`,
          section: "summary",
        }),
      });

      const data = await response.json();

      if (data.success) {
        const generated = data.data.content;
        if (typeof generated === "string") {
          setSummary(generated);
        } else if (generated.summary) {
          setSummary(generated.summary);
        }
      } else {
        alert(data.error || "생성에 실패했습니다");
      }
    } catch (error) {
      console.error("생성 실패:", error);
      alert("생성에 실패했습니다");
    } finally {
      setGenerating(false);
    }
  };

  const handleRAGGenerate = async () => {
    if (!ragPrompt.trim()) {
      alert("이력서 내용을 간단히 설명해주세요 (예: 프론트엔드 개발자 이력서)");
      return;
    }

    setRagGenerating(true);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: ragPrompt,
          useRAG: true,
        }),
      });

      const data = await response.json();

      if (data.success) {
        // 생성된 이력서로 리다이렉트
        if (data.data.resume?.id) {
          alert(`✅ ${data.data.relevantExperiencesCount}개의 경험을 기반으로 이력서가 생성되었습니다!`);
          router.push(`/resumes/${data.data.resume.id}`);
        }
      } else {
        alert(data.error || "생성에 실패했습니다");
      }
    } catch (error) {
      console.error("RAG 생성 실패:", error);
      alert("생성에 실패했습니다");
    } finally {
      setRagGenerating(false);
    }
  };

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
            이력서 목록
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">새 이력서 작성</h1>
          <p className="text-gray-600 mt-2">
            기본 정보를 입력하여 이력서를 만들어보세요
          </p>
        </div>

        <div className="space-y-6">
          {/* AI 이력서 자동 생성 (RAG) */}
          <Card className="border-primary/50 bg-primary/5">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                <CardTitle className="text-primary">AI로 전체 이력서 자동 생성</CardTitle>
              </div>
              <CardDescription>
                업로드한 경험을 기반으로 AI가 완전한 이력서를 자동으로 작성합니다
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="ragPrompt">어떤 이력서를 만들까요?</Label>
                <Input
                  id="ragPrompt"
                  value={ragPrompt}
                  onChange={(e) => setRagPrompt(e.target.value)}
                  placeholder="예: 5년차 프론트엔드 개발자 이력서, React 전문가 이력서"
                  className="mt-2"
                />
              </div>
              <Button
                onClick={handleRAGGenerate}
                disabled={ragGenerating || !ragPrompt.trim()}
                className="w-full"
                size="lg"
              >
                {ragGenerating ? (
                  <>
                    <span className="animate-spin mr-2">⏳</span>
                    AI가 경험을 분석하고 이력서를 작성하는 중...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    경험 기반 이력서 자동 생성
                  </>
                )}
              </Button>
              <div className="text-xs text-gray-600 bg-white/50 p-3 rounded">
                <p className="font-medium mb-1">💡 작동 방식:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>업로드한 프로젝트 경험을 AI가 자동으로 분석</li>
                  <li>관련성 높은 경험을 선별하여 이력서에 반영</li>
                  <li>전문적인 형식으로 완성된 이력서 생성</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* 구분선 */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="bg-gray-50 px-4 text-gray-500">또는 직접 입력</span>
            </div>
          </div>

          {/* 이력서 제목 */}
          <Card>
            <CardHeader>
              <CardTitle>이력서 제목</CardTitle>
              <CardDescription>
                이력서를 구분하기 위한 제목을 입력하세요
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="예: 프론트엔드 개발자 이력서"
              />
            </CardContent>
          </Card>

          {/* 개인 정보 */}
          <Card>
            <CardHeader>
              <CardTitle>개인 정보</CardTitle>
              <CardDescription>연락처와 개인 정보를 입력하세요</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">이름 *</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="홍길동"
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="email">이메일 *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="hong@example.com"
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="phone">전화번호</Label>
                  <Input
                    id="phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="010-1234-5678"
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="location">위치</Label>
                  <Input
                    id="location"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="서울, 대한민국"
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="website">웹사이트</Label>
                  <Input
                    id="website"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://mywebsite.com"
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="linkedin">LinkedIn</Label>
                  <Input
                    id="linkedin"
                    value={linkedin}
                    onChange={(e) => setLinkedin(e.target.value)}
                    placeholder="https://linkedin.com/in/username"
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="github">GitHub</Label>
                  <Input
                    id="github"
                    value={github}
                    onChange={(e) => setGithub(e.target.value)}
                    placeholder="https://github.com/username"
                    className="mt-2"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 요약 */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>요약</CardTitle>
                  <CardDescription>
                    자신을 간단히 소개하는 요약문을 작성하세요
                  </CardDescription>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleAIGenerate}
                  disabled={generating || !summary.trim()}
                >
                  {generating ? (
                    <>
                      <span className="animate-spin mr-2">⏳</span>
                      생성 중...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      AI 개선
                    </>
                  )}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Textarea
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="예: 5년 경력의 풀스택 개발자로, React와 Node.js를 활용한 웹 애플리케이션 개발에 전문성을 가지고 있습니다..."
                className="min-h-[120px]"
              />
            </CardContent>
          </Card>

          {/* 스킬 */}
          <Card>
            <CardHeader>
              <CardTitle>기술 스택</CardTitle>
              <CardDescription>
                보유 기술을 쉼표(,)로 구분하여 입력하세요
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Input
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="React, TypeScript, Node.js, PostgreSQL, AWS"
              />
            </CardContent>
          </Card>

          {/* 저장 버튼 */}
          <div className="flex gap-3">
            <Button
              onClick={handleSave}
              disabled={saving}
              className="flex-1"
              size="lg"
            >
              {saving ? (
                <>
                  <span className="animate-spin mr-2">⏳</span>
                  저장 중...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  이력서 저장
                </>
              )}
            </Button>
            <Button
              variant="outline"
              onClick={() => router.push("/resumes")}
              disabled={saving}
              size="lg"
            >
              취소
            </Button>
          </div>

          {/* 안내 */}
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="pt-6">
              <p className="text-sm text-blue-800">
                💡 기본 정보를 저장한 후, 경력·프로젝트·학력 등은 이력서 상세 페이지에서
                추가할 수 있습니다. 또는 공고 기반 이력서 생성 기능을 사용하면 AI가
                자동으로 내용을 채워줍니다.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
