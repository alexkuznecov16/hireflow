"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BriefcaseBusiness,
  CircuitBoard,
  LayoutDashboard,
  Link,
  LogOut,
  Plus,
  Search,
  Settings,
  TrendingUp,
} from "lucide-react";

import { apiRequest } from "@/lib/api";
import type {
  ApplicationsResponse,
  ApplicationStatus,
  JobApplication,
} from "@/types/application";

import styles from "./dashboard.module.scss";

const statusLabels: Record<ApplicationStatus, string> = {
  SAVED: "Saved",
  APPLIED: "Applied",
  INTERVIEW: "Interview",
  OFFER: "Offer",
  REJECTED: "Rejected",
};

export default function DashboardPage() {
  const router = useRouter();

  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [userName, setUserName] = useState("User");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      const token = localStorage.getItem("hireflow_token");
      const storedUser = localStorage.getItem("hireflow_user");

      if (!token) {
        router.replace("/login");
        return;
      }

      if (storedUser) {
        try {
          const user = JSON.parse(storedUser);
          setUserName(user.name || "User");
        } catch {
          localStorage.removeItem("hireflow_user");
        }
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
            : "Could not load applications."
        );
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [router]);

  const stats = useMemo(() => {
    return {
      total: applications.length,
      applied: applications.filter(
        (item) => item.status === "APPLIED"
      ).length,
      interviews: applications.filter(
        (item) => item.status === "INTERVIEW"
      ).length,
      offers: applications.filter(
        (item) => item.status === "OFFER"
      ).length,
    };
  }, [applications]);

  const filteredApplications = applications.filter((application) => {
    const query = search.toLowerCase();

    return (
      application.company.toLowerCase().includes(query) ||
      application.position.toLowerCase().includes(query)
    );
  });

  function handleLogout() {
    localStorage.removeItem("hireflow_token");
    localStorage.removeItem("hireflow_user");
    router.replace("/login");
  }

  return (

      <section className={styles.main}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>WORKSPACE</p>
            <h1>Dashboard</h1>
          </div>

          <div className={styles.userInfo}>
            <div className={styles.avatar}>
              {userName.charAt(0).toUpperCase()}
            </div>
            <span>{userName}</span>
          </div>
        </header>

        <div className={styles.welcome}>
          <div>
            <h2>Welcome back, {userName} 👋</h2>
            <p>Here&apos;s an overview of your job search progress.</p>
          </div>

          <button
            className={styles.addButton}
            onClick={() => router.push("/dashboard/applications/new")}
          >
            <Plus size={18} />
            Add application
          </button>
        </div>

        <section className={styles.stats}>
          <StatCard label="Total Applications" value={stats.total} />
          <StatCard label="Applied" value={stats.applied} />
          <StatCard label="Interviews" value={stats.interviews} />
          <StatCard label="Offers" value={stats.offers} />
        </section>

        <section className={styles.applicationsSection}>
          <div className={styles.sectionHeader}>
            <div>
              <h2>Recent Applications</h2>
              <p>Keep track of your career opportunities.</p>
            </div>

            <div className={styles.search}>
              <Search size={17} />
              <input
                type="text"
                placeholder="Search applications..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <p className={styles.message}>Loading applications...</p>
          ) : error ? (
            <p className={styles.error}>{error}</p>
          ) : filteredApplications.length === 0 ? (
            <div className={styles.empty}>
              <BriefcaseBusiness size={32} />
              <h3>No applications found</h3>
              <p>
                {search
                  ? "Try another search term."
                  : "Add your first job application to get started."}
              </p>
            </div>
          ) : (
            <div className={styles.tableWrapper}>
              <table>
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Position</th>
                    <th>Status</th>
                    <th>Location</th>
                    <th>Added</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredApplications.map((application) => (
                    <tr key={application.id}>
                      <td className={styles.company}>
                        {application.company}
                      </td>
                      <td>{application.position}</td>
                      <td>
                        <span
                          className={`${styles.status} ${styles[application.status.toLowerCase()]}`}
                        >
                          {statusLabels[application.status]}
                        </span>
                      </td>
                      <td>{application.location || "—"}</td>
                      <td>
                        {new Date(application.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </section>
  );
}

function StatCard({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className={styles.statCard}>
      <p>{label}</p>
      <strong>{value}</strong>
    </div>
  );
}