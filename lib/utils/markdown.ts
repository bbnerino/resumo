import type { Resume, ResumeContent } from "@/types";

/**
 * 이력서를 Markdown 형식으로 변환
 */
export function convertResumeToMarkdown(resume: Resume): string {
  const content = resume.content;
  let markdown = "";

  // 제목
  markdown += `# ${resume.title}\n\n`;

  // 개인 정보
  if (content.personal) {
    const personal = content.personal;
    markdown += `## 연락처\n\n`;

    if (personal.name) markdown += `**이름:** ${personal.name}  \n`;
    if (personal.email) markdown += `**이메일:** ${personal.email}  \n`;
    if (personal.phone) markdown += `**전화:** ${personal.phone}  \n`;
    if (personal.location) markdown += `**위치:** ${personal.location}  \n`;
    if (personal.website) markdown += `**웹사이트:** [${personal.website}](${personal.website})  \n`;
    if (personal.linkedin) markdown += `**LinkedIn:** [${personal.linkedin}](${personal.linkedin})  \n`;
    if (personal.github) markdown += `**GitHub:** [${personal.github}](${personal.github})  \n`;

    markdown += `\n`;
  }

  // 요약
  if (content.summary) {
    markdown += `## 요약\n\n`;
    markdown += `${content.summary}\n\n`;
  }

  // 경력
  if (content.experience && content.experience.length > 0) {
    markdown += `## 경력\n\n`;

    content.experience.forEach((exp) => {
      markdown += `### ${exp.position} @ ${exp.company}\n\n`;
      markdown += `*${exp.startDate} ~ ${exp.endDate || "현재"}*`;
      if (exp.location) markdown += ` | ${exp.location}`;
      markdown += `\n\n`;

      if (exp.description) {
        markdown += `${exp.description}\n\n`;
      }

      if (exp.achievements && exp.achievements.length > 0) {
        markdown += `**주요 성과:**\n\n`;
        exp.achievements.forEach((achievement) => {
          markdown += `- ${achievement}\n`;
        });
        markdown += `\n`;
      }
    });
  }

  // 프로젝트
  if (content.projects && content.projects.length > 0) {
    markdown += `## 프로젝트\n\n`;

    content.projects.forEach((project) => {
      markdown += `### ${project.name}\n\n`;

      if (project.startDate || project.endDate) {
        markdown += `*${project.startDate || "?"} ~ ${project.endDate || "현재"}*\n\n`;
      }

      markdown += `${project.description}\n\n`;

      if (project.technologies && project.technologies.length > 0) {
        markdown += `**기술 스택:** ${project.technologies.join(", ")}\n\n`;
      }

      if (project.url) {
        markdown += `**링크:** [${project.url}](${project.url})\n\n`;
      }
    });
  }

  // 스킬
  if (content.skills && content.skills.length > 0) {
    markdown += `## 기술 스택\n\n`;
    content.skills.forEach((skill) => {
      markdown += `- ${skill}\n`;
    });
    markdown += `\n`;
  }

  // 학력
  if (content.education && content.education.length > 0) {
    markdown += `## 학력\n\n`;

    content.education.forEach((edu) => {
      markdown += `### ${edu.school}\n\n`;
      markdown += `**${edu.degree}** - ${edu.field}\n\n`;
      markdown += `*${edu.startDate} ~ ${edu.endDate || "현재"}*`;
      if (edu.location) markdown += ` | ${edu.location}`;
      markdown += `\n\n`;

      if (edu.gpa) {
        markdown += `**학점:** ${edu.gpa}\n\n`;
      }

      if (edu.description) {
        markdown += `${edu.description}\n\n`;
      }
    });
  }

  // 자격증
  if (content.certifications && content.certifications.length > 0) {
    markdown += `## 자격증\n\n`;

    content.certifications.forEach((cert) => {
      markdown += `- **${cert.name}** - ${cert.issuer} (${cert.date})`;
      if (cert.url) {
        markdown += ` - [인증서](${cert.url})`;
      }
      markdown += `\n`;
    });
    markdown += `\n`;
  }

  // 푸터
  markdown += `---\n\n`;
  markdown += `*생성일: ${new Date(resume.created_at).toLocaleDateString("ko-KR")}*  \n`;
  markdown += `*마지막 수정: ${new Date(resume.updated_at).toLocaleDateString("ko-KR")}*\n`;

  return markdown;
}

/**
 * Markdown 파일로 다운로드
 */
export function downloadMarkdown(markdown: string, filename: string) {
  const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${filename}.md`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * 이력서를 MD 파일로 다운로드
 */
export function downloadResumeAsMarkdown(resume: Resume) {
  const markdown = convertResumeToMarkdown(resume);
  const filename = resume.title.replace(/[^a-zA-Z0-9가-힣\s]/g, "").replace(/\s+/g, "_");
  downloadMarkdown(markdown, filename);
}
