
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";
import type {
  ApplicationStatus,
  ApplicationsResponse,
  JobApplication,
} from "@/types/application";

import styles from "./board.module.scss";

const columns: {
  status: ApplicationStatus;
  title: string;
}[] = [
  { status: "SAVED", title: "Saved" },
  { status: "APPLIED", title: "Applied" },
  { status: "INTERVIEW", title: "Interview" },
  { status: "OFFER", title: "Offer" },
  { status: "REJECTED", title: "Rejected" },
];

interface UpdateResponse {
  success: boolean;
  message: string;
  application: JobApplication;
}

export default function BoardPage() {
  const router = useRouter();

  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverStatus, setDragOverStatus] =
    useState<ApplicationStatus | null>(null);
  const [error, setError] = useState("");

  // Load applications from the backend
  useEffect(() => {
    async function loadApplications() {
      const token = localStorage.getItem("hireflow_token");

      if (!token) {
        router.replace("/login");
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
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load applications."
        );
      } finally {
        setLoading(false);
      }
    }

    loadApplications();
  }, [router]);

  // Update application status in the database
  async function changeStatus(
    applicationId: string,
    status: ApplicationStatus
  ) {
    const token = localStorage.getItem("hireflow_token");

    if (!token) {
      router.replace("/login");
      return;
    }

    setUpdatingId(applicationId);
    setError("");

    try {
      const response = await apiRequest<UpdateResponse>(
        `/applications/${applicationId}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      setApplications((previous) =>
        previous.map((application) =>
          application.id === applicationId
            ? response.application
            : application
        )
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update application."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  // Start dragging an application card
  function handleDragStart(
    event: React.DragEvent<HTMLElement>,
    applicationId: string
  ) {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", applicationId);

    setDraggingId(applicationId);
  }

  // Allow dropping a card into a column
  function handleDragOver(
    event: React.DragEvent<HTMLElement>,
    status: ApplicationStatus
  ) {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";

    setDragOverStatus(status);
  }

  // Drop the card and update its status
  function handleDrop(
    event: React.DragEvent<HTMLElement>,
    status: ApplicationStatus
  ) {
    event.preventDefault();

    const applicationId =
      event.dataTransfer.getData("text/plain");

    setDragOverStatus(null);
    setDraggingId(null);

    if (!applicationId) return;

    const application = applications.find(
      (item) => item.id === applicationId
    );

    if (!application || application.status === status) return;

    if (updatingId) return;

    changeStatus(applicationId, status);
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>WORKSPACE</p>
          <h1>Applications Board</h1>
          <p className={styles.subtitle}>
            Track every opportunity through your job search.
          </p>
        </div>

        <button
          className={styles.addButton}
          onClick={() =>
            router.push("/dashboard/applications/new")
          }
        >
          + Add application
        </button>
      </header>

      {error && (
        <div className={styles.error}>
          {error}
        </div>
      )}

      {loading ? (
        <p className={styles.message}>
          Loading applications...
        </p>
      ) : (
        <div className={styles.board}>
          {columns.map((column) => {
            const columnApplications = applications.filter(
              (application) =>
                application.status === column.status
            );

            return (
              <section
                className={`${styles.column} ${
                  dragOverStatus === column.status
                    ? styles.dragOver
                    : ""
                }`}
                key={column.status}
                onDragOver={(event) =>
                  handleDragOver(event, column.status)
                }
                onDrop={(event) =>
                  handleDrop(event, column.status)
                }
                onDragLeave={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                    setDragOverStatus(null);
                  }
                }}
              >
                <div className={styles.columnHeader}>
                  <h2>{column.title}</h2>
                  <span>{columnApplications.length}</span>
                </div>

                <div className={styles.cards}>
                  {columnApplications.length === 0 ? (
                    <p className={styles.empty}>
                      No applications
                    </p>
                  ) : (
                    columnApplications.map((application) => (
                      <article
                        className={`${styles.applicationCard} ${
                          draggingId === application.id
                            ? styles.dragging
                            : ""
                        }`}
                        key={application.id}
                        draggable={
                          updatingId !== application.id
                        }
                        onDragStart={(event) =>
                          handleDragStart(
                            event,
                            application.id
                          )
                        }
                        onDragEnd={() => {
                          setDraggingId(null);
                          setDragOverStatus(null);
                        }}
                      >
                        <h3>{application.company}</h3>

                        <p className={styles.position}>
                          {application.position}
                        </p>

                        {application.location && (
                          <p className={styles.location}>
                            {application.location}
                          </p>
                        )}

                        <label className={styles.statusLabel}>
                          Change status

                          <select
                            value={application.status}
                            disabled={
                              updatingId === application.id
                            }
                            onChange={(event) =>
                              changeStatus(
                                application.id,
                                event.target.value as ApplicationStatus
                              )
                            }
                          >
                            {columns.map((option) => (
                              <option
                                key={option.status}
                                value={option.status}
                              >
                                {option.title}
                              </option>
                            ))}
                          </select>
                        </label>

                        {updatingId === application.id && (
                          <p className={styles.updating}>
                            Updating...
                          </p>
                        )}
                      </article>
                    ))
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </main>
  );
}
