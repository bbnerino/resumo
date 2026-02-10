"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, FileText, CheckCircle2, AlertCircle } from "lucide-react";

export default function ExperienceUploadPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      validateAndSetFile(selectedFile);
    }
  };

  const validateAndSetFile = (selectedFile: File) => {
    setError("");
    setSuccess(false);

    // 파일 형식 체크
    const ext = selectedFile.name.split(".").pop()?.toLowerCase();
    if (ext !== "md" && ext !== "txt") {
      setError("MD 또는 TXT 파일만 업로드 가능합니다");
      return;
    }

    // 파일 크기 체크 (10MB)
    if (selectedFile.size > 10 * 1024 * 1024) {
      setError("파일 크기는 10MB 이하여야 합니다");
      return;
    }

    setFile(selectedFile);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      validateAndSetFile(droppedFile);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError("파일을 선택해주세요");
      return;
    }

    setUploading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/experiences/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "업로드에 실패했습니다");
      }

      setSuccess(true);
      setFile(null);

      // 3초 후 목록 페이지로 이동
      setTimeout(() => {
        router.push("/experiences");
      }, 2000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">경험 업로드</h1>
          <p className="text-gray-600 mt-2">
            프로젝트 경험이나 업무 내역을 MD 또는 TXT 파일로 업로드하세요
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>파일 업로드</CardTitle>
            <CardDescription>
              Markdown(.md) 또는 텍스트(.txt) 파일을 업로드하세요. 최대 10MB까지 가능합니다.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* 드래그 앤 드롭 영역 */}
            <div
              className={`
                border-2 border-dashed rounded-lg p-8 text-center transition-colors
                ${dragActive ? "border-primary bg-primary/5" : "border-gray-300"}
                ${file ? "bg-gray-50" : ""}
              `}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              {!file ? (
                <div className="space-y-4">
                  <div className="flex justify-center">
                    <Upload className="w-12 h-12 text-gray-400" />
                  </div>
                  <div>
                    <p className="text-gray-700 font-medium">
                      파일을 드래그하거나 클릭하여 선택하세요
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      MD, TXT 파일만 가능 (최대 10MB)
                    </p>
                  </div>
                  <Label
                    htmlFor="file-upload"
                    className="inline-block cursor-pointer"
                  >
                    <div className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90 transition-colors">
                      파일 선택
                    </div>
                    <Input
                      id="file-upload"
                      type="file"
                      accept=".md,.txt"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </Label>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex justify-center">
                    <FileText className="w-12 h-12 text-primary" />
                  </div>
                  <div>
                    <p className="text-gray-900 font-medium">{file.name}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      {(file.size / 1024).toFixed(2)} KB
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setFile(null);
                      setError("");
                      setSuccess(false);
                    }}
                  >
                    파일 변경
                  </Button>
                </div>
              )}
            </div>

            {/* 에러 메시지 */}
            {error && (
              <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-lg">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            {/* 성공 메시지 */}
            {success && (
              <div className="flex items-center gap-2 p-4 bg-green-50 border border-green-200 rounded-lg">
                <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                <p className="text-sm text-green-800">
                  업로드가 완료되었습니다! 경험 목록으로 이동합니다...
                </p>
              </div>
            )}

            {/* 업로드 버튼 */}
            <div className="flex gap-3">
              <Button
                onClick={handleUpload}
                disabled={!file || uploading}
                className="flex-1"
              >
                {uploading ? (
                  <>
                    <span className="animate-spin mr-2">⏳</span>
                    업로드 중...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    업로드
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                onClick={() => router.push("/experiences")}
                disabled={uploading}
              >
                취소
              </Button>
            </div>

            {/* 안내 사항 */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-medium text-blue-900 mb-2">💡 팁</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• 프로젝트 설명, 담당 업무, 성과 등을 구체적으로 작성하세요</li>
                <li>• 사용한 기술 스택과 도구를 명시하세요</li>
                <li>• 정량적인 성과(수치, 지표 등)를 포함하면 좋습니다</li>
                <li>• 업로드한 경험은 AI가 분석하여 공고에 맞는 이력서를 생성할 때 활용됩니다</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
