
export type InterviewType =
  | "TECHNICAL"
  | "HR"
  | "BEHAVIORAL"
  | "FINAL"
  | "OTHER";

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
