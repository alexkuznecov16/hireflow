"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, CalendarClock } from "lucide-react";

import { apiRequest } from "@/lib/api";
import type {
  InterviewResponse,
  InterviewType,
  UpdateInterviewInput,
} from "@/types/interview";

import styles from "./edit.module.scss";

const interviewTypes: InterviewType[] = [
  "TECHNICAL",
  "HR",
  "BEHAVIORAL",
  "FINAL",
  "OTHER",
];

function toLocalDateTime(value: string): string {
  const date = new Date(value);
  const timezoneOffset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - timezoneOffset)
    .toISOString()
    .slice(0, 16);
}

export default function EditInterviewPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const interviewId = params.id;

  const [scheduledAt, setScheduledAt] = useState("");
  const [interviewType, setInterviewType] =
    useState<InterviewType>("TECHNICAL");
  const [meetingUrl, setMeetingUrl] = useState("");
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadInterview() {
      const token = localStorage.getItem("hireflow_token");

      if (!token) {
        router.push("/login");
        return;
      }

      try {
        const response = await apiRequest<InterviewResponse>(
          `/interviews/${interviewId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const interview = response.interview;

        setScheduledAt(toLocalDateTime(interview.scheduledAt));
        setInterviewType(interview.interviewType ?? "OTHER");
        setMeetingUrl(interview.meetingUrl ?? "");
        setNotes(interview.notes ?? "");
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load interview."
        );
      } finally {
        setLoading(false);
      }
    }

    loadInterview();
  }, [interviewId, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const token = localStorage.getItem("hireflow_token");

    if (!token) {
      router.push("/login");
      return;
    }

    if (!scheduledAt) {
      setError("Please select an interview date.");
      return;
    }

    try {
      setSaving(true);

      const payload: UpdateInterviewInput = {
        scheduledAt: new Date(scheduledAt).toISOString(),
        interviewType,
        meetingUrl: meetingUrl.trim(),
        notes: notes.trim(),
      };

      await apiRequest<InterviewResponse>(
        `/interviews/${interviewId}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      router.push("/dashboard/interviews");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update interview."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className={styles.page}>Loading interview...</div>;
  }

  return (
    <div className={styles.page}>
      <button
        type="button"
        className={styles.backButton}
        onClick={() => router.push("/dashboard/interviews")}
      >
        <ArrowLeft size={18} />
        Back to Interviews
      </button>

      <div className={styles.heading}>
        <div className={styles.icon}>
          <CalendarClock size={24} />
        </div>

        <div>
          <h1>Edit Interview</h1>
          <p>Update the interview details.</p>
        </div>
      </div>

      <form className={styles.form} onSubmit={handleSubmit}>
        {error && <div className={styles.error}>{error}</div>}

        <div className={styles.field}>
          <label htmlFor="scheduledAt">Date & Time</label>
          <input
            id="scheduledAt"
            type="datetime-local"
            value={scheduledAt}
            onChange={(event) => setScheduledAt(event.target.value)}
            required
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="interviewType">Interview Type</label>
          <select
            id="interviewType"
            value={interviewType}
            onChange={(event) =>
              setInterviewType(event.target.value as InterviewType)
            }
          >
            {interviewTypes.map((type) => (
              <option key={type} value={type}>
                {type.charAt(0) + type.slice(1).toLowerCase()}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="meetingUrl">Meeting URL</label>
          <input
            id="meetingUrl"
            type="url"
            placeholder="https://meet.google.com/..."
            value={meetingUrl}
            onChange={(event) => setMeetingUrl(event.target.value)}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="notes">Notes</label>
          <textarea
            id="notes"
            rows={5}
            placeholder="Interview preparation notes..."
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
          />
        </div>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.cancelButton}
            onClick={() => router.push("/dashboard/interviews")}
          >
            Cancel
          </button>

          <button
            type="submit"
            className={styles.submitButton}
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}