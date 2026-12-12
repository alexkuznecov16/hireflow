
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from "recharts";
import {
  BriefcaseBusiness,
  Send,
  Users,
  Trophy,
} from "lucide-react";

import { apiRequest } from "@/lib/api";
import type {
  ApplicationsResponse,
  ApplicationStatus,
  JobApplication,
} from "@/types/application";

import styles from "./analytics.module.scss";

const statusConfig: {
  status: ApplicationStatus;
  label: string;
  color: string;
}[] = [
  { status: "SAVED", label: "Saved", color: "#94a3b8" },
  { status: "APPLIED", label: "Applied", color: "#60a5fa" },
  { status: "INTERVIEW", label: "Interview", color: "#c084fc" },
  { status: "OFFER", label: "Offer", color: "#4ade80" },
  { status: "REJECTED", label: "Rejected", color: "#f87171" },
];

const chartColors = [
  "#6366f1",
  "#22c55e",
  "#f59e0b",
  "#06b6d4",
  "#a855f7",
];

function StatCard({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <div className={styles.statCard}>
      <div className={styles.statInfo}>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>

      <div
        className={styles.statIcon}
        style={{ color, backgroundColor: `${color}18` }}
      >
        <Icon size={21} />
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  const router = useRouter();

  const [applications, setApplications] = useState<JobApplication[]>([]);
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
            : "Failed to load analytics."
        );
      } finally {
        setLoading(false);
      }
    }

    loadApplications();
  }, [router]);

  const analytics = useMemo(() => {
    const total = applications.length;

    const countByStatus = (status: ApplicationStatus) =>
      applications.filter((application) => application.status === status)
        .length;

    const applied = countByStatus("APPLIED");
    const interviews = countByStatus("INTERVIEW");
    const offers = countByStatus("OFFER");

    const statusData = statusConfig.map((item) => ({
      name: item.label,
      applications: countByStatus(item.status),
      color: item.color,
    }));

    const employmentCounts = applications.reduce<Record<string, number>>(
      (counts, application) => {
        const type = application.employmentType || "Not specified";
        counts[type] = (counts[type] || 0) + 1;
        return counts;
      },
      {}
    );

    const employmentData = Object.entries(employmentCounts).map(
      ([name, value]) => ({
        name: name.replaceAll("_", " "),
        value,
      })
    );

    const now = new Date();

    const monthlyData = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - (5 - index),
        1
      );

      return {
        year: date.getFullYear(),
        month: date.getMonth(),
        name: date.toLocaleDateString("en-US", { month: "short" }),
        applications: 0,
      };
    });

    applications.forEach((application) => {
      const createdAt = new Date(application.createdAt);

      const month = monthlyData.find(
        (item) =>
          item.year === createdAt.getFullYear() &&
          item.month === createdAt.getMonth()
      );

      if (month) {
        month.applications += 1;
      }
    });

    const progressedApplications = applications.filter((application) =>
      ["APPLIED", "INTERVIEW", "OFFER", "REJECTED"].includes(
        application.status
      )
    ).length;

    const interviewConversion = progressedApplications
      ? Math.round(((interviews + offers) / progressedApplications) * 100)
      : 0;

    const offerRate = total
      ? Math.round((offers / total) * 100)
      : 0;

    return {
      total,
      applied,
      interviews,
      offers,
      statusData,
      employmentData,
      monthlyData,
      interviewConversion,
      offerRate,
    };
  }, [applications]);

  if (loading) {
    return <main className={styles.page}>Loading analytics...</main>;
  }

  if (error) {
    return (
      <main className={styles.page}>
        <p className={styles.error}>{error}</p>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1>Analytics</h1>
          <p>Understand your job search performance.</p>
        </div>
      </header>

      <section className={styles.statsGrid}>
        <StatCard
          label="Total applications"
          value={analytics.total}
          icon={BriefcaseBusiness}
          color="#818cf8"
        />
        <StatCard
          label="Applied"
          value={analytics.applied}
          icon={Send}
          color="#60a5fa"
        />
        <StatCard
          label="Interviews"
          value={analytics.interviews}
          icon={Users}
          color="#c084fc"
        />
        <StatCard
          label="Offers"
          value={analytics.offers}
          icon={Trophy}
          color="#4ade80"
        />
      </section>

      <section className={styles.chartsGrid}>
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h2>Applications by status</h2>
            <p>Current distribution</p>
          </div>

          <div className={styles.chart}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analytics.statusData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#263247"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#111827",
                    border: "1px solid #6366f1",
                    borderRadius: 8,
                    color: "#f8fafc",
                  }}
                  labelStyle={{
                    color: "#c7d2fe",
                    fontWeight: 600,
                  }}
                  itemStyle={{
                    color: "#a5b4fc",
                    fontWeight: 500,
                  }}
                  cursor={{ fill: "rgba(129, 140, 248, 0.08)" }}
                />
                <Bar
                  dataKey="applications"
                  name="Applications"
                  radius={[5, 5, 0, 0]}
                >
                  {analytics.statusData.map((item) => (
                    <Cell key={item.name} fill={item.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h2>Employment types</h2>
            <p>Distribution by job type</p>
          </div>

          <div className={styles.chart}>
            {analytics.employmentData.length === 0 ? (
              <div className={styles.noData}>No employment data yet.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.employmentData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="45%"
                    outerRadius={90}
                    innerRadius={52}
                    paddingAngle={3}
                  >
                    {analytics.employmentData.map((item, index) => (
                      <Cell
                        key={item.name}
                        fill={chartColors[index % chartColors.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "#111827",
                      border: "1px solid #334155",
                      borderRadius: 8,
                      color: "#f8fafc",
                    }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    wrapperStyle={{ fontSize: 11, color: "#94a3b8" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className={`${styles.chartCard} ${styles.wideCard}`}>
          <div className={styles.chartHeader}>
            <h2>Application activity</h2>
            <p>New applications created over the last 6 months</p>
          </div>

          <div className={styles.chart}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={analytics.monthlyData}
                margin={{ top: 10, right: 15, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#263247"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: "#111827",
                    border: "1px solid #334155",
                    borderRadius: 8,
                    color: "#f8fafc",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="applications"
                  name="New applications"
                  stroke="#818cf8"
                  strokeWidth={3}
                  dot={{ fill: "#818cf8", strokeWidth: 0, r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className={styles.insightsGrid}>
        <div className={styles.insightCard}>
          <span>Interview conversion</span>
          <strong>{analytics.interviewConversion}%</strong>
          <p>
            Interviews and offers among applications that moved beyond Saved.
          </p>
        </div>

        <div className={styles.insightCard}>
          <span>Offer rate</span>
          <strong>{analytics.offerRate}%</strong>
          <p>Offers as a percentage of all your applications.</p>
        </div>
      </section>
    </main>
  );
}
