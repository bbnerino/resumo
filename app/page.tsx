import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FileText, Sparkles, Zap } from "lucide-react";
import { AuthService } from "@/app/(server)/services/auth.service";

export default async function Home() {
  // 이미 로그인된 사용자는 대시보드로 리다이렉트
  const user = await AuthService.getCurrentUser();
  if (user) {
    redirect("/resumes");
  }
  return (
    <main className="min-h-screen bg-gradient-to-b from-orange-50 to-white">
      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <nav className="flex justify-between items-center mb-20">
          <div className="flex items-center space-x-2">
            <FileText className="w-8 h-8 text-primary" />
            <span className="text-2xl font-bold text-gray-900">Resume AI</span>
          </div>
          <div className="space-x-4">
            <Link href="/login">
              <Button variant="ghost">로그인</Button>
            </Link>
            <Link href="/signup">
              <Button>시작하기</Button>
            </Link>
          </div>
        </nav>

        {/* Hero Section */}
        <div className="text-center max-w-4xl mx-auto mb-20">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            AI가 만드는
            <span className="text-primary"> 완벽한 이력서</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Claude AI를 활용하여 몇 분 만에 전문적인 이력서를 작성하세요
          </p>
          <div className="flex justify-center space-x-4">
            <Link href="/signup">
              <Button size="lg" className="text-lg">
                무료로 시작하기
              </Button>
            </Link>
            <Link href="#features">
              <Button size="lg" variant="outline" className="text-lg">
                더 알아보기
              </Button>
            </Link>
          </div>
        </div>

        {/* Features */}
        <div id="features" className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <div className="bg-white p-8 rounded-lg shadow-sm border border-gray-200">
            <Sparkles className="w-12 h-12 text-primary mb-4" />
            <h3 className="text-xl font-semibold mb-3">AI 자동 생성</h3>
            <p className="text-gray-600">
              Claude AI가 당신의 경력을 분석하여 맞춤형 이력서를 생성합니다
            </p>
          </div>

          <div className="bg-white p-8 rounded-lg shadow-sm border border-gray-200">
            <Zap className="w-12 h-12 text-primary mb-4" />
            <h3 className="text-xl font-semibold mb-3">실시간 편집</h3>
            <p className="text-gray-600">
              직관적인 에디터로 실시간으로 수정하고 결과를 확인하세요
            </p>
          </div>

          <div className="bg-white p-8 rounded-lg shadow-sm border border-gray-200">
            <FileText className="w-12 h-12 text-primary mb-4" />
            <h3 className="text-xl font-semibold mb-3">다양한 템플릿</h3>
            <p className="text-gray-600">
              직무별로 최적화된 이력서 템플릿을 제공합니다
            </p>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center mt-20">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            지금 바로 시작하세요
          </h2>
          <p className="text-gray-600 mb-8">
            회원가입하고 첫 번째 이력서를 무료로 생성해보세요
          </p>
          <Link href="/signup">
            <Button size="lg" className="text-lg">
              무료 회원가입
            </Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
