
import type { JobApplication } from "./application";

export type InterviewType =
  | "TECHNICAL"
  | "HR"
  | "BEHAVIORAL"
  | "FINAL"
  | "OTHER";

export interface Interview {
  id: string;
  applicationId: string;
  scheduledAt: string;
  interviewType: InterviewType | null;
  meetingUrl: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  application?: Pick<
    JobApplication,
    "id" | "company" | "position"
  >;
}

export interface InterviewsResponse {
  success: boolean;
  count: number;
  interviews: Interview[];
}

export interface InterviewResponse {
  success: boolean;
  message?: string;
  interview: Interview;
}

export interface CreateInterviewInput {
  scheduledAt: string;
  interviewType?: InterviewType;
  meetingUrl?: string;
  notes?: string;
}

export interface UpdateInterviewInput {
  scheduledAt?: string;
  interviewType?: InterviewType;
  meetingUrl?: string;
  notes?: string;
}
