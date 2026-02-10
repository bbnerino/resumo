import { SignupForm } from "@/components/auth/SignupForm";
import { FileText } from "lucide-react";
import Link from "next/link";

export default function SignupPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-orange-50 to-white px-4">
      <div className="w-full max-w-md">
        <Link href="/" className="flex items-center justify-center space-x-2 mb-8">
          <FileText className="w-8 h-8 text-primary" />
          <span className="text-2xl font-bold text-gray-900">Resume AI</span>
        </Link>
        <SignupForm />
      </div>
    </div>
  );
}
