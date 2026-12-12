
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  BriefcaseBusiness,
  Building2,
  MapPin,
  Link as LinkIcon,
  FileText,
  Euro,
  Save,
} from "lucide-react";

import { apiRequest } from "@/lib/api";
import type {
  ApplicationStatus,
  CreateApplicationInput,
  JobApplication,
} from "@/types/application";

import styles from "./new.module.scss";

interface CreateApplicationResponse {
  success: boolean;
  message: string;
  application: JobApplication;
}

export default function NewApplicationPage() {
  const router = useRouter();

  const [formData, setFormData] = useState<CreateApplicationInput>({
    company: "",
    position: "",
    location: "",
    jobUrl: "",
    notes: "",
    salaryMin: undefined,
    salaryMax: undefined,
    salaryCurrency: "EUR",
    employmentType: "FULL_TIME",
    status: "SAVED",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]:
        name === "salaryMin" || name === "salaryMax"
          ? value === ""
            ? undefined
            : Number(value)
          : value,
    }));
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");

    if (
      formData.salaryMin !== undefined &&
      formData.salaryMax !== undefined &&
      formData.salaryMin > formData.salaryMax
    ) {
      setError("Minimum salary cannot exceed maximum salary.");
      return;
    }

    const token = localStorage.getItem("hireflow_token");

    if (!token) {
      router.push("/login");
      return;
    }

    setLoading(true);

    try {
      const payload: CreateApplicationInput = {
        ...formData,
        company: formData.company.trim(),
        position: formData.position.trim(),
      };

      await apiRequest<CreateApplicationResponse>(
        "/applications",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to create application."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <Link href="/dashboard" className={styles.backLink}>
          <ArrowLeft size={18} />
          Back to dashboard
        </Link>

        <div className={styles.heading}>
          <div className={styles.headingIcon}>
            <BriefcaseBusiness size={25} />
          </div>

          <div>
            <h1>Add new application</h1>
            <p>
              Keep track of a new opportunity in your job search.
            </p>
          </div>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          <section className={styles.section}>
            <h2>Job information</h2>

            <div className={styles.grid}>
              <label className={styles.field}>
                <span>Company *</span>
                <div className={styles.inputWrapper}>
                  <Building2 size={17} />
                  <input
                    name="company"
                    value={formData.company}
                    onChange={handleChange}
                    placeholder="e.g. Google"
                    required
                    maxLength={100}
                  />
                </div>
              </label>

              <label className={styles.field}>
                <span>Position *</span>
                <div className={styles.inputWrapper}>
                  <BriefcaseBusiness size={17} />
                  <input
                    name="position"
                    value={formData.position}
                    onChange={handleChange}
                    placeholder="e.g. Frontend Developer"
                    required
                    maxLength={100}
                  />
                </div>
              </label>

              <label className={styles.field}>
                <span>Location</span>
                <div className={styles.inputWrapper}>
                  <MapPin size={17} />
                  <input
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="e.g. Riga, Latvia"
                  />
                </div>
              </label>

              <label className={styles.field}>
                <span>Job URL</span>
                <div className={styles.inputWrapper}>
                  <LinkIcon size={17} />
                  <input
                    type="url"
                    name="jobUrl"
                    value={formData.jobUrl}
                    onChange={handleChange}
                    placeholder="https://..."
                  />
                </div>
              </label>
            </div>
          </section>

          <section className={styles.section}>
            <h2>Employment details</h2>

            <div className={styles.grid}>
              <label className={styles.field}>
                <span>Employment type</span>
                <select
                  name="employmentType"
                  value={formData.employmentType}
                  onChange={handleChange}
                >
                  <option value="FULL_TIME">Full-time</option>
                  <option value="PART_TIME">Part-time</option>
                  <option value="CONTRACT">Contract</option>
                  <option value="INTERNSHIP">Internship</option>
                  <option value="FREELANCE">Freelance</option>
                </select>
              </label>

              <label className={styles.field}>
                <span>Application status</span>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="SAVED">Saved</option>
                  <option value="APPLIED">Applied</option>
                  <option value="INTERVIEW">Interview</option>
                  <option value="OFFER">Offer</option>
                  <option value="REJECTED">Rejected</option>
                </select>
              </label>
            </div>
          </section>

          <section className={styles.section}>
            <h2>Salary range</h2>

            <div className={styles.grid}>
              <label className={styles.field}>
                <span>Minimum salary</span>
                <div className={styles.inputWrapper}>
                  <Euro size={17} />
                  <input
                    type="number"
                    name="salaryMin"
                    value={formData.salaryMin ?? ""}
                    onChange={handleChange}
                    placeholder="30000"
                    min="0"
                  />
                </div>
              </label>

              <label className={styles.field}>
                <span>Maximum salary</span>
                <div className={styles.inputWrapper}>
                  <Euro size={17} />
                  <input
                    type="number"
                    name="salaryMax"
                    value={formData.salaryMax ?? ""}
                    onChange={handleChange}
                    placeholder="45000"
                    min="0"
                  />
                </div>
              </label>
            </div>
          </section>

          <section className={styles.section}>
            <h2>Additional notes</h2>

            <label className={styles.field}>
              <span>Notes</span>
              <div className={styles.textareaWrapper}>
                <FileText size={17} />
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Add useful information about this opportunity..."
                  rows={5}
                />
              </div>
            </label>
          </section>

          {error && (
            <div className={styles.error}>
              {error}
            </div>
          )}

          <div className={styles.actions}>
            <Link
              href="/dashboard"
              className={styles.cancelButton}
            >
              Cancel
            </Link>

            <button
              type="submit"
              className={styles.submitButton}
              disabled={loading}
            >
              <Save size={17} />
              {loading ? "Saving..." : "Save application"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
