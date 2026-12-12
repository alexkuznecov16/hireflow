
"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";

import { apiRequest } from "@/lib/api";
import {
  ApplicationStatus,
  EmploymentType,
  JobApplication,
} from "@/types/application";

import styles from "./edit.module.scss";

interface ApplicationResponse {
  success: boolean;
  application: JobApplication;
}

const statuses: ApplicationStatus[] = [
  "SAVED",
  "APPLIED",
  "INTERVIEW",
  "OFFER",
  "REJECTED",
];

const employmentTypes: EmploymentType[] = [
  "FULL_TIME",
  "PART_TIME",
  "CONTRACT",
  "INTERNSHIP",
  "FREELANCE",
];

export default function EditApplicationPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const applicationId = params.id;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [company, setCompany] = useState("");
  const [position, setPosition] = useState("");
  const [location, setLocation] = useState("");
  const [jobUrl, setJobUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [salaryMin, setSalaryMin] = useState("");
  const [salaryMax, setSalaryMax] = useState("");
  const [salaryCurrency, setSalaryCurrency] = useState("EUR");
  const [employmentType, setEmploymentType] = useState("");
  const [status, setStatus] = useState<ApplicationStatus>("SAVED");

  useEffect(() => {
    async function loadApplication() {
      const token = localStorage.getItem("hireflow_token");

      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        const data = await apiRequest<ApplicationResponse>(
          `/applications/${applicationId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const application = data.application;

        setCompany(application.company);
        setPosition(application.position);
        setLocation(application.location || "");
        setJobUrl(application.jobUrl || "");
        setNotes(application.notes || "");
        setSalaryMin(
          application.salaryMin !== null
            ? String(application.salaryMin)
            : ""
        );
        setSalaryMax(
          application.salaryMax !== null
            ? String(application.salaryMax)
            : ""
        );
        setSalaryCurrency(application.salaryCurrency || "EUR");
        setEmploymentType(application.employmentType || "");
        setStatus(application.status);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load application."
        );
      } finally {
        setLoading(false);
      }
    }

    loadApplication();
  }, [applicationId, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const token = localStorage.getItem("hireflow_token");

    if (!token) {
      router.replace("/login");
      return;
    }

    setSaving(true);
    setError("");

    const payload = {
      company: company.trim(),
      position: position.trim(),
      location: location.trim() || undefined,
      jobUrl: jobUrl.trim() || undefined,
      notes: notes.trim() || undefined,
      salaryMin: salaryMin.trim()
        ? Number(salaryMin)
        : undefined,
      salaryMax: salaryMax.trim()
        ? Number(salaryMax)
        : undefined,
      salaryCurrency,
      employmentType: employmentType || undefined,
      status,
    };

    try {
      await apiRequest(`/applications/${applicationId}`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      router.push("/dashboard/applications");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update application."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <main className={styles.page}>Loading application...</main>;
  }

  if (error && !company) {
    return (
      <main className={styles.page}>
        <p className={styles.error}>{error}</p>
        <button
          type="button"
          className={styles.secondaryButton}
          onClick={() => router.push("/dashboard/applications")}
        >
          Back to applications
        </button>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <button
        type="button"
        className={styles.backButton}
        onClick={() => router.push("/dashboard/applications")}
      >
        <ArrowLeft size={17} />
        Back to applications
      </button>

      <header className={styles.header}>
        <h1>Edit application</h1>
        <p>Update the details of your job application.</p>
      </header>

      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.grid}>
          <label className={styles.field}>
            <span>Company *</span>
            <input
              required
              value={company}
              onChange={(event) => setCompany(event.target.value)}
              placeholder="e.g. Amazon"
            />
          </label>

          <label className={styles.field}>
            <span>Position *</span>
            <input
              required
              value={position}
              onChange={(event) => setPosition(event.target.value)}
              placeholder="e.g. Frontend Developer"
            />
          </label>

          <label className={styles.field}>
            <span>Location</span>
            <input
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="e.g. Riga, Latvia"
            />
          </label>

          <label className={styles.field}>
            <span>Job URL</span>
            <input
              type="url"
              value={jobUrl}
              onChange={(event) => setJobUrl(event.target.value)}
              placeholder="https://..."
            />
          </label>

          <label className={styles.field}>
            <span>Minimum salary</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={salaryMin}
              onChange={(event) => setSalaryMin(event.target.value)}
              placeholder="e.g. 2000"
            />
          </label>

          <label className={styles.field}>
            <span>Maximum salary</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={salaryMax}
              onChange={(event) => setSalaryMax(event.target.value)}
              placeholder="e.g. 3000"
            />
          </label>

          <label className={styles.field}>
            <span>Currency</span>
            <select
              value={salaryCurrency}
              onChange={(event) => setSalaryCurrency(event.target.value)}
            >
              <option value="EUR">EUR</option>
              <option value="USD">USD</option>
              <option value="GBP">GBP</option>
            </select>
          </label>

          <label className={styles.field}>
            <span>Employment type</span>
            <select
              value={employmentType}
              onChange={(event) => setEmploymentType(event.target.value)}
            >
              <option value="">Not specified</option>
              {employmentTypes.map((type) => (
                <option key={type} value={type}>
                  {type.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </label>

          <label className={styles.field}>
            <span>Status</span>
            <select
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as ApplicationStatus)
              }
            >
              {statuses.map((item) => (
                <option key={item} value={item}>
                  {item.charAt(0) + item.slice(1).toLowerCase()}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className={styles.field}>
          <span>Notes</span>
          <textarea
            rows={5}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Add your notes about this application..."
          />
        </label>

        {error && <p className={styles.error}>{error}</p>}

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => router.push("/dashboard/applications")}
          >
            Cancel
          </button>

          <button
            type="submit"
            className={styles.saveButton}
            disabled={saving}
          >
            <Save size={17} />
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>
    </main>
  );
}
