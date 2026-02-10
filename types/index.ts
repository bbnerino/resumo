// User Types
export interface User {
  id: string;
  email: string;
  created_at: string;
}

// Resume Types
export interface Resume {
  id: string;
  user_id: string;
  title: string;
  content: ResumeContent;
  created_at: string;
  updated_at: string;
}

export interface ResumeContent {
  personal?: PersonalInfo;
  summary?: string;
  experience?: WorkExperience[];
  education?: Education[];
  skills?: string[];
  projects?: Project[];
  certifications?: Certification[];
}

export interface PersonalInfo {
  name: string;
  email: string;
  phone?: string;
  location?: string;
  website?: string;
  linkedin?: string;
  github?: string;
}

export interface WorkExperience {
  id: string;
  company: string;
  position: string;
  location?: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  description: string;
  achievements?: string[];
}

export interface Education {
  id: string;
  school: string;
  degree: string;
  field: string;
  location?: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  gpa?: string;
  description?: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  technologies?: string[];
  url?: string;
  startDate?: string;
  endDate?: string;
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  date: string;
  url?: string;
}

// Generation History
export interface Generation {
  id: string;
  resume_id: string;
  prompt: string;
  response: string;
  model: string;
  tokens_used?: number;
  created_at: string;
}

// Embedding Types
export interface Embedding {
  id: string;
  content: string;
  embedding: number[];
  metadata: Record<string, any>;
  created_at: string;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Auth Types
export interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupCredentials {
  email: string;
  password: string;
  confirmPassword: string;
}

// Generation Request
export interface GenerateResumeRequest {
  resumeId?: string;
  prompt: string;
  context?: Partial<ResumeContent>;
  section?: keyof ResumeContent;
}

export interface GenerateResumeResponse {
  content: string;
  tokensUsed?: number;
}

// Experience Types
export interface Experience {
  id: string;
  user_id: string;
  title: string;
  file_name: string;
  file_type: string;
  content: string;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface ExperienceEmbedding {
  id: string;
  experience_id: string;
  user_id: string;
  content: string;
  embedding: number[];
  metadata: Record<string, any>;
  created_at: string;
}

// Job Posting Types
export interface JobPosting {
  title: string;
  company?: string;
  description: string;
  requirements?: string[];
  responsibilities?: string[];
}
