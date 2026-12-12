
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  Clock,
  Video,
  Building2,
  Plus,
  ExternalLink,
  Trash2,
  Pencil,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { apiRequest } from "@/lib/api";
import type {
  Interview,
  InterviewsResponse,
  InterviewType,
} from "@/types/interview";

import styles from "./interviews.module.scss";

const interviewTypeLabels: Record<InterviewType, string> = {
  TECHNICAL: "Technical",
  HR: "HR",
  BEHAVIORAL: "Behavioral",
  FINAL: "Final",
  OTHER: "Other",
};

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatTime(date: string) {
  return new Date(date).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Returns a local date key, for example: 2026-12-15.
function getDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function InterviewsPage() {
  const router = useRouter();

  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [currentMonth, setCurrentMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });

  const [selectedDay, setSelectedDay] = useState(() =>
    getDateKey(new Date())
  );

  useEffect(() => {
    async function loadInterviews() {
      const token = localStorage.getItem("hireflow_token");

      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        const response = await apiRequest<InterviewsResponse>(
          "/interviews",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setInterviews(response.interviews);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load interviews."
        );
      } finally {
        setLoading(false);
      }
    }

    loadInterviews();
  }, [router]);

  const upcomingInterviews = useMemo(() => {
    const now = new Date();

    return interviews
      .filter((interview) => new Date(interview.scheduledAt) >= now)
      .sort(
        (a, b) =>
          new Date(a.scheduledAt).getTime() -
          new Date(b.scheduledAt).getTime()
      );
  }, [interviews]);

  const pastInterviews = useMemo(() => {
    const now = new Date();

    return interviews
      .filter((interview) => new Date(interview.scheduledAt) < now)
      .sort(
        (a, b) =>
          new Date(b.scheduledAt).getTime() -
          new Date(a.scheduledAt).getTime()
      );
  }, [interviews]);

  // Prepare the calendar grid for the currently displayed month.
  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const totalCells = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;

    return Array.from({ length: totalCells }, (_, index) => {
      const dayNumber = index - firstWeekday + 1;

      if (dayNumber < 1 || dayNumber > daysInMonth) {
        return null;
      }

      return new Date(year, month, dayNumber);
    });
  }, [currentMonth]);

  // Group interviews by their local calendar date.
  const interviewsByDay = useMemo(() => {
    const grouped: Record<string, Interview[]> = {};

    interviews.forEach((interview) => {
      const key = getDateKey(new Date(interview.scheduledAt));

      if (!grouped[key]) {
        grouped[key] = [];
      }

      grouped[key].push(interview);
    });

    return grouped;
  }, [interviews]);

  const selectedDayInterviews = useMemo(() => {
    return [...(interviewsByDay[selectedDay] ?? [])].sort(
      (a, b) =>
        new Date(a.scheduledAt).getTime() -
        new Date(b.scheduledAt).getTime()
    );
  }, [interviewsByDay, selectedDay]);

  const selectedDateLabel = useMemo(() => {
    const [year, month, day] = selectedDay.split("-").map(Number);

    return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }, [selectedDay]);

  function changeMonth(direction: number) {
    setCurrentMonth(
      (previous) =>
        new Date(
          previous.getFullYear(),
          previous.getMonth() + direction,
          1
        )
    );
  }

  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this interview?"
    );

    if (!confirmed) return;

    const token = localStorage.getItem("hireflow_token");

    if (!token) {
      router.replace("/login");
      return;
    }

    try {
      await apiRequest(`/interviews/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setInterviews((previous) =>
        previous.filter((interview) => interview.id !== id)
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to delete interview."
      );
    }
  }

  function renderInterviewCard(interview: Interview) {
    return (
      <article
        className={styles.interviewCard}
        key={interview.id}
      >
        <div className={styles.cardTop}>
          <div className={styles.companyInfo}>
            <div className={styles.companyIcon}>
              <Building2 size={20} />
            </div>

            <div>
              <h3>
                {interview.application?.company ?? "Unknown company"}
              </h3>
              <p>
                {interview.application?.position ?? "Unknown position"}
              </p>
            </div>
          </div>

          <span className={styles.typeBadge}>
            {interview.interviewType
              ? interviewTypeLabels[interview.interviewType]
              : "General"}
          </span>
        </div>

        <div className={styles.cardDetails}>
          <div>
            <CalendarDays size={16} />
            <span>{formatDate(interview.scheduledAt)}</span>
          </div>

          <div>
            <Clock size={16} />
            <span>{formatTime(interview.scheduledAt)}</span>
          </div>
        </div>

        {interview.notes && (
          <p className={styles.notes}>{interview.notes}</p>
        )}

        <div className={styles.cardActions}>
          {interview.meetingUrl && (
            <a
              href={interview.meetingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.meetingButton}
            >
              <Video size={16} />
              Join meeting
              <ExternalLink size={14} />
            </a>
          )}

          <button
            className={styles.iconButton}
            onClick={() =>
              router.push(
                `/dashboard/interviews/${interview.id}/edit`
              )
            }
            aria-label="Edit interview"
          >
            <Pencil size={16} />
          </button>

          <button
            className={styles.deleteButton}
            onClick={() => handleDelete(interview.id)}
            aria-label="Delete interview"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </article>
    );
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>JOB SEARCH</p>
          <h1>Interviews</h1>
          <p className={styles.subtitle}>
            Manage your upcoming interviews and track your progress.
          </p>
        </div>

        <button
          className={styles.addButton}
          onClick={() => router.push("/dashboard/interviews/new")}
        >
          <Plus size={18} />
          Schedule interview
        </button>
      </header>

      {error && <div className={styles.error}>{error}</div>}

      {loading ? (
        <p className={styles.message}>Loading interviews...</p>
      ) : interviews.length === 0 ? (
        <div className={styles.emptyState}>
          <CalendarDays size={42} />
          <h2>No interviews scheduled</h2>
          <p>Your scheduled interviews will appear here.</p>
          <button
            className={styles.addButton}
            onClick={() => router.push("/dashboard/interviews/new")}
          >
            <Plus size={18} />
            Schedule your first interview
          </button>
        </div>
      ) : (
        <>
          <section className={styles.stats}>
            <div className={styles.statCard}>
              <span>All interviews</span>
              <strong>{interviews.length}</strong>
            </div>

            <div className={styles.statCard}>
              <span>Upcoming</span>
              <strong>{upcomingInterviews.length}</strong>
            </div>

            <div className={styles.statCard}>
              <span>Completed</span>
              <strong>{pastInterviews.length}</strong>
            </div>
          </section>

          {/* Interview calendar */}
          <section className={styles.calendarSection}>
            <div className={styles.calendarHeader}>
              <div>
                <h2>Interview Calendar</h2>
                <p>View your scheduled interviews by date.</p>
              </div>

              <div className={styles.monthControls}>
                <button
                  type="button"
                  onClick={() => changeMonth(-1)}
                  aria-label="Previous month"
                >
                  <ChevronLeft size={20} />
                </button>

                <strong>
                  {currentMonth.toLocaleDateString("en-GB", {
                    month: "long",
                    year: "numeric",
                  })}
                </strong>

                <button
                  type="button"
                  onClick={() => changeMonth(1)}
                  aria-label="Next month"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>

            <div className={styles.calendarGrid}>
              {weekdays.map((weekday) => (
                <div className={styles.weekday} key={weekday}>
                  {weekday}
                </div>
              ))}

              {calendarDays.map((date, index) => {
                if (!date) {
                  return (
                    <div
                      className={styles.emptyCalendarDay}
                      key={`empty-${index}`}
                    />
                  );
                }

                const key = getDateKey(date);
                const dayInterviews = interviewsByDay[key] ?? [];
                const isSelected = selectedDay === key;
                const isToday = getDateKey(new Date()) === key;

                return (
                  <button
                    type="button"
                    key={key}
                    className={[
                      styles.calendarDay,
                      isSelected ? styles.selectedDay : "",
                      isToday ? styles.today : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    onClick={() => setSelectedDay(key)}
                    aria-label={`${key}, ${dayInterviews.length} interviews`}
                    aria-pressed={isSelected}
                  >
                    <span className={styles.dayNumber}>
                      {date.getDate()}
                    </span>

                    {dayInterviews.length > 0 && (
                      <span className={styles.dayIndicator}>
                        <span className={styles.dayDot} />
                        <span className={styles.dayCount}>
                          {dayInterviews.length}
                        </span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className={styles.calendarLegend}>
              <span className={styles.legendDot} />
              Scheduled interviews
            </div>

            <div className={styles.selectedDaySection}>
              <h3>{selectedDateLabel}</h3>

              {selectedDayInterviews.length === 0 ? (
                <p className={styles.noDayInterviews}>
                  No interviews scheduled for this day.
                </p>
              ) : (
                <div className={styles.selectedDayList}>
                  {selectedDayInterviews.map((interview) => (
                    <div
                      className={styles.calendarInterview}
                      key={interview.id}
                    >
                      <div className={styles.calendarInterviewTime}>
                        {formatTime(interview.scheduledAt)}
                      </div>

                      <div className={styles.calendarInterviewInfo}>
                        <strong>
                          {interview.application?.company ??
                            "Unknown company"}
                        </strong>
                        <span>
                          {interview.application?.position ??
                            "Unknown position"}
                        </span>
                        <span className={styles.calendarInterviewType}>
                          {interview.interviewType
                            ? interviewTypeLabels[interview.interviewType]
                            : "General"}
                        </span>
                      </div>

                      <button
                        type="button"
                        className={styles.calendarEditButton}
                        onClick={() =>
                          router.push(
                            `/dashboard/interviews/${interview.id}/edit`
                          )
                        }
                      >
                        <Pencil size={15} />
                        Edit
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {upcomingInterviews.length > 0 && (
            <section className={styles.section}>
              <h2>Upcoming interviews</h2>
              <div className={styles.interviewGrid}>
                {upcomingInterviews.map(renderInterviewCard)}
              </div>
            </section>
          )}

          {pastInterviews.length > 0 && (
            <section className={styles.section}>
              <h2>Past interviews</h2>
              <div className={styles.interviewGrid}>
                {pastInterviews.map(renderInterviewCard)}
              </div>
            </section>
          )}
        </>
      )}
    </main>
  );
}
