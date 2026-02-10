"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Save, Trash2 } from "lucide-react";
import type { Experience } from "@/types";

export default function ExperienceDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [experience, setExperience] = useState<Experience | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");

  useEffect(() => {
    if (id) {
      fetchExperience();
    }
  }, [id]);

  const fetchExperience = async () => {
    try {
      const response = await fetch(`/api/experiences/${id}`);
      const data = await response.json();

      if (data.success) {
        setExperience(data.data);
        setTitle(data.data.title);
        setContent(data.data.content);
        setTags(data.data.tags?.join(", ") || "");
      }
    } catch (error) {
      console.error("경험 조회 실패:", error);
      alert("경험을 불러오는데 실패했습니다");
      router.push("/experiences");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!title.trim() || !content.trim()) {
      alert("제목과 내용을 입력해주세요");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(`/api/experiences/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          content: content.trim(),
          tags: tags
            .split(",")
            .map((t) => t.trim())
            .filter((t) => t.length > 0),
        }),
      });

      const data = await response.json();

      if (data.success) {
        alert("저장되었습니다");
        setExperience(data.data);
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
      const response = await fetch(`/api/experiences/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (data.success) {
        alert("삭제되었습니다");
        router.push("/experiences");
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

  if (loading) {
    return (
      <div className="container mx-auto py-8 px-4">
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">로딩 중...</div>
        </div>
      </div>
    );
  }

  if (!experience) {
    return (
      <div className="container mx-auto py-8 px-4">
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">경험을 찾을 수 없습니다</div>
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
            onClick={() => router.push("/experiences")}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            목록으로
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">경험 수정</h1>
          <p className="text-gray-600 mt-2">경험 내용을 수정하고 저장하세요</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>경험 정보</CardTitle>
            <CardDescription>
              제목, 내용, 태그를 수정할 수 있습니다. 내용을 수정하면 AI 임베딩도 자동으로
              업데이트됩니다.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* 파일 정보 */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="text-sm text-gray-600">
                <div>
                  <span className="font-medium">파일명:</span> {experience.file_name}
                </div>
                <div>
                  <span className="font-medium">업로드 날짜:</span>{" "}
                  {new Date(experience.created_at).toLocaleString("ko-KR")}
                </div>
                {experience.updated_at !== experience.created_at && (
                  <div>
                    <span className="font-medium">마지막 수정:</span>{" "}
                    {new Date(experience.updated_at).toLocaleString("ko-KR")}
                  </div>
                )}
              </div>
            </div>

            {/* 제목 */}
            <div>
              <Label htmlFor="title">제목</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="경험 제목"
                className="mt-2"
              />
            </div>

            {/* 내용 */}
            <div>
              <Label htmlFor="content">내용</Label>
              <Textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="경험 내용을 입력하세요..."
                className="mt-2 min-h-[400px] font-mono text-sm"
              />
              <p className="text-xs text-gray-500 mt-1">
                {content.length}자 · Markdown 형식을 사용할 수 있습니다
              </p>
            </div>

            {/* 태그 */}
            <div>
              <Label htmlFor="tags">태그</Label>
              <Input
                id="tags"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="태그1, 태그2, 태그3 (쉼표로 구분)"
                className="mt-2"
              />
              <p className="text-xs text-gray-500 mt-1">
                태그는 쉼표(,)로 구분하여 입력하세요
              </p>
            </div>

            {/* 버튼 */}
            <div className="flex gap-3 pt-4">
              <Button
                onClick={handleSave}
                disabled={saving || deleting}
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

            {/* 안내 */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                💡 내용을 수정하면 AI 임베딩이 자동으로 재생성됩니다. 공고 기반
                이력서 생성 시 업데이트된 내용이 반영됩니다.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
