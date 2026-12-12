
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";

import { apiRequest } from "@/lib/api";
import {
  ApplicationsResponse,
  ApplicationStatus,
  JobApplication,
} from "@/types/application";

import styles from "./applications.module.scss";

const statusLabels: Record<ApplicationStatus, string> = {
  SAVED: "Saved",
  APPLIED: "Applied",
  INTERVIEW: "Interview",
  OFFER: "Offer",
  REJECTED: "Rejected",
};

export default function ApplicationsPage() {
  const router = useRouter();

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadApplications() {
      const token = localStorage.getItem("hireflow_token");

      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        const data = await apiRequest<ApplicationsResponse>(
          "/applications",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setApplications(data.applications);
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

  const filteredApplications = useMemo(() => {
    return applications.filter((application) => {
      const matchesSearch =
        application.company.toLowerCase().includes(search.toLowerCase()) ||
        application.position.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "ALL" ||
        application.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [applications, search, statusFilter]);

  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this application?"
    );

    if (!confirmed) return;

    const token = localStorage.getItem("hireflow_token");

    if (!token) {
      router.replace("/login");
      return;
    }

    try {
      setDeletingId(id);
      setError("");

      await apiRequest(`/applications/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setApplications((current) =>
        current.filter((application) => application.id !== id)
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to delete application."
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1>Applications</h1>
          <p>Manage and track all your job applications.</p>
        </div>

        <button
          className={styles.addButton}
          onClick={() => router.push("/dashboard/applications/new")}
        >
          <Plus size={18} />
          Add application
        </button>
      </header>

      <section className={styles.toolbar}>
        <div className={styles.search}>
          <Search size={18} />
          <input
            type="text"
            placeholder="Search company or position..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="ALL">All statuses</option>
          {Object.entries(statusLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </section>

      {loading ? (
        <p className={styles.message}>Loading applications...</p>
      ) : error ? (
        <p className={styles.error}>{error}</p>
      ) : filteredApplications.length === 0 ? (
        <div className={styles.empty}>
          <h2>No applications found</h2>
          <p>Try changing your search or add a new application.</p>
        </div>
      ) : (
        <section className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Company</th>
                <th>Position</th>
                <th>Location</th>
                <th>Status</th>
                <th>Employment</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredApplications.map((application) => (
                <tr key={application.id}>
                  <td>{application.company}</td>
                  <td>{application.position}</td>
                  <td>{application.location || "—"}</td>
                  <td>
                    <span
                      className={`${styles.status} ${
                        styles[application.status.toLowerCase()]
                      }`}
                    >
                      {statusLabels[application.status]}
                    </span>
                  </td>
                  <td>
                    {application.employmentType
                      ?.replaceAll("_", " ") || "—"}
                  </td>
                  <td>
                    {new Date(application.createdAt).toLocaleDateString()}
                  </td>
                  <td>
                    <div className={styles.actions}>
                      <button
                        type="button"
                        className={styles.editButton}
                        title="Edit application"
                        onClick={() =>
                          router.push(
                            `/dashboard/applications/${application.id}/edit`
                          )
                        }>
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        className={styles.deleteButton}
                        title="Delete application"
                        disabled={deletingId === application.id}
                        onClick={() => handleDelete(application.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <p className={styles.count}>
        Showing {filteredApplications.length} of {applications.length} applications
      </p>
    </main>
  );
}
