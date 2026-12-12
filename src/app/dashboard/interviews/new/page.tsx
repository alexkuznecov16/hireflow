"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, CalendarPlus } from "lucide-react";

import { apiRequest } from "@/lib/api";
import type {
  ApplicationsResponse,
  JobApplication,
} from "@/types/application";
import type {
  CreateInterviewInput,
  InterviewResponse,
  InterviewType,
} from "@/types/interview";

import styles from "./new.module.scss";

const interviewTypes: InterviewType[] = [
  "TECHNICAL",
  "HR",
  "BEHAVIORAL",
  "FINAL",
  "OTHER",
];

export default function NewInterviewPage() {
  const router = useRouter();

  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [applicationId, setApplicationId] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [interviewType, setInterviewType] =
    useState<InterviewType>("TECHNICAL");
  const [meetingUrl, setMeetingUrl] = useState("");
  const [notes, setNotes] = useState("");

  const [loadingApplications, setLoadingApplications] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadApplications() {
      const token = localStorage.getItem("hireflow_token");

      if (!token) {
        router.push("/login");
        return;
      }

      try {
        const response = await apiRequest<ApplicationsResponse>(
          "/applications",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setApplications(response.applications);

        if (response.applications.length > 0) {
          setApplicationId(response.applications[0].id);
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load job applications."
        );
      } finally {
        setLoadingApplications(false);
      }
    }

    loadApplications();
  }, [router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const token = localStorage.getItem("hireflow_token");

    if (!token) {
      router.push("/login");
      return;
    }

    if (!applicationId || !scheduledAt) {
      setError("Please select a job application and interview date.");
      return;
    }

    try {
      setSaving(true);

      const payload: CreateInterviewInput = {
        scheduledAt: new Date(scheduledAt).toISOString(),
        interviewType,
        ...(meetingUrl.trim() && { meetingUrl: meetingUrl.trim() }),
        ...(notes.trim() && { notes: notes.trim() }),
      };

      await apiRequest<InterviewResponse>(
        `/applications/${applicationId}/interviews`,
        {
          method: "POST",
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
          : "Failed to create interview."
      );
    } finally {
      setSaving(false);
    }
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
          <CalendarPlus size={24} />
        </div>

        <div>
          <h1>Schedule an Interview</h1>
          <p>Create a new interview for one of your job applications.</p>
        </div>
      </div>

      <form className={styles.form} onSubmit={handleSubmit}>
        {error && <div className={styles.error}>{error}</div>}

        <div className={styles.field}>
          <label htmlFor="application">Job Application</label>

          <select
            id="application"
            value={applicationId}
            onChange={(event) => setApplicationId(event.target.value)}
            disabled={loadingApplications || applications.length === 0}
            required
          >
            <option value="">
              {loadingApplications
                ? "Loading applications..."
                : "Select a job application"}
            </option>

            {applications.map((application) => (
              <option key={application.id} value={application.id}>
                {application.company} — {application.position}
              </option>
            ))}
          </select>

          {!loadingApplications && applications.length === 0 && (
            <p className={styles.hint}>
              You need to create a job application before scheduling an
              interview.
            </p>
          )}
        </div>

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
            placeholder="What should you prepare for this interview?"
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
            disabled={
              saving ||
              loadingApplications ||
              applications.length === 0
            }
          >
            {saving ? "Scheduling..." : "Schedule Interview"}
          </button>
        </div>
      </form>
    </div>
  );
}