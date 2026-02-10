export type Database = {
  public: {
    Tables: {
      resumes: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          content: any;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          content?: any;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          content?: any;
          created_at?: string;
          updated_at?: string;
        };
      };
      generations: {
        Row: {
          id: string;
          resume_id: string;
          prompt: string;
          response: string;
          model: string;
          tokens_used: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          resume_id: string;
          prompt: string;
          response: string;
          model?: string;
          tokens_used?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          resume_id?: string;
          prompt?: string;
          response?: string;
          model?: string;
          tokens_used?: number | null;
          created_at?: string;
        };
      };
      embeddings: {
        Row: {
          id: string;
          content: string;
          embedding: number[];
          metadata: any;
          created_at: string;
        };
        Insert: {
          id?: string;
          content: string;
          embedding: number[];
          metadata?: any;
          created_at?: string;
        };
        Update: {
          id?: string;
          content?: string;
          embedding?: number[];
          metadata?: any;
          created_at?: string;
        };
      };
    };
  };
};
