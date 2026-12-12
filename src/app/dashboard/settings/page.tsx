
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Save,
  UserRound,
  Mail,
  Loader2,
  ShieldCheck,
  CalendarDays,
  AlertTriangle,
  Trash2,
  X,
} from "lucide-react";

import { apiRequest } from "@/lib/api";
import type { User } from "@/types/auth";
import styles from "./settings.module.scss";

interface UserResponse {
  success: boolean;
  user: User;
}

interface UpdateUserResponse {
  success: boolean;
  message: string;
  user: User;
}

interface DeleteUserResponse {
  success: boolean;
  message: string;
}

export default function SettingsPage() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showDeleteConfirmation, setShowDeleteConfirmation] =
    useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      const token = localStorage.getItem("hireflow_token");

      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        const response = await apiRequest<UserResponse>("/users/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setUser(response.user);
        setName(response.user.name);
        setEmail(response.user.email);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Could not load profile."
        );
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [router]);

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");

    const token = localStorage.getItem("hireflow_token");

    if (!token) {
      router.replace("/login");
      return;
    }

    setSaving(true);

    try {
      const response = await apiRequest<UpdateUserResponse>(
        "/users/me",
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
          }),
        }
      );

      setUser(response.user);
      setName(response.user.name);
      setEmail(response.user.email);

      localStorage.setItem(
        "hireflow_user",
        JSON.stringify(response.user)
      );

      window.dispatchEvent(new Event("hireflow:user-updated"));

      setSuccess("Profile updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not update profile."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAccount() {
    setDeleteError("");

    const token = localStorage.getItem("hireflow_token");

    if (!token) {
      router.replace("/login");
      return;
    }

    if (!deletePassword) {
      setDeleteError("Please enter your password.");
      return;
    }

    setDeleting(true);

    try {
      await apiRequest<DeleteUserResponse>("/users/me", {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          password: deletePassword,
        }),
      });

      localStorage.removeItem("hireflow_token");
      localStorage.removeItem("hireflow_user");

      router.replace("/register");
    } catch (err) {
      setDeleteError(
        err instanceof Error
          ? err.message
          : "Could not delete account."
      );
    } finally {
      setDeleting(false);
    }
  }

  function closeDeleteConfirmation() {
    if (deleting) return;

    setShowDeleteConfirmation(false);
    setDeletePassword("");
    setDeleteError("");
  }

  if (loading) {
    return (
      <div className={styles.loading}>
        <Loader2 size={22} className={styles.spinner} />
        <span>Loading settings...</span>
      </div>
    );
  }

  if (!user) {
    return (
      <main className={styles.settingsPage}>
        <p className={styles.error}>
          {error || "Could not load profile."}
        </p>
      </main>
    );
  }

  return (
    <main className={styles.settingsPage}>
      <header className={styles.pageHeader}>
        <div>
          <span className={styles.eyebrow}>PREFERENCES</span>
          <h1>Settings</h1>
          <p>
            Manage your account, personal information and security.
          </p>
        </div>
      </header>

      {/* Profile Information */}
      <section className={styles.settingsSection}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionIcon}>
            <UserRound size={20} />
          </div>

          <div>
            <h2>Profile Information</h2>
            <p>Update your personal details.</p>
          </div>
        </div>

        <form onSubmit={handleSave} className={styles.form}>
          <div className={styles.field}>
            <label htmlFor="name">Full name</label>

            <div className={styles.inputWrapper}>
              <UserRound size={18} />
              <input
                id="name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                minLength={2}
                maxLength={50}
                autoComplete="name"
                required
              />
            </div>
          </div>

          <div className={styles.field}>
            <label htmlFor="email">Email address</label>

            <div className={styles.inputWrapper}>
              <Mail size={18} />
              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
              />
            </div>
          </div>

          {error && (
            <p className={styles.error}>{error}</p>
          )}

          {success && (
            <p className={styles.success}>{success}</p>
          )}

          <div className={styles.formFooter}>
            <button type="submit" disabled={saving}>
              {saving ? (
                <Loader2 size={17} className={styles.spinner} />
              ) : (
                <Save size={17} />
              )}

              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </section>

      {/* Account Information */}
      <section className={styles.settingsSection}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionIcon}>
            <ShieldCheck size={20} />
          </div>

          <div>
            <h2>Account Information</h2>
            <p>Details about your HireFlow account.</p>
          </div>
        </div>

        <div className={styles.accountInfo}>
          <div>
            <span>Account ID</span>
            <strong>{user.id}</strong>
          </div>

          <div>
            <span>Member since</span>
            <strong>
              <CalendarDays size={15} />
              {new Date(user.createdAt).toLocaleDateString()}
            </strong>
          </div>

          <div>
            <span>Account status</span>
            <strong className={styles.accountStatus}>
              <span />
              Active
            </strong>
          </div>
        </div>
      </section>

      {/* Danger Zone */}
      <section className={styles.dangerZone}>
        <div className={styles.sectionHeader}>
          <div className={styles.dangerIcon}>
            <AlertTriangle size={20} />
          </div>

          <div>
            <h2>Danger Zone</h2>
            <p>Irreversible actions related to your account.</p>
          </div>
        </div>

        <div className={styles.dangerContent}>
          <div>
            <h3>Delete account</h3>
            <p>
              Permanently delete your account and all associated data,
              including applications and interviews. This action
              cannot be undone.
            </p>
          </div>

          <button
            type="button"
            className={styles.deleteButton}
            onClick={() => setShowDeleteConfirmation(true)}
          >
            <Trash2 size={17} />
            Delete account
          </button>
        </div>
      </section>

      {/* Delete Confirmation */}
      {showDeleteConfirmation && (
        <div className={styles.modalOverlay}>
          <div
            className={styles.deleteModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
          >
            <button
              type="button"
              className={styles.modalClose}
              onClick={closeDeleteConfirmation}
              disabled={deleting}
              aria-label="Close dialog"
            >
              <X size={20} />
            </button>

            <div className={styles.modalIcon}>
              <AlertTriangle size={25} />
            </div>

            <h2 id="delete-title">Delete your account?</h2>

            <p>
              This will permanently delete your HireFlow account,
              applications and interviews. You will not be able to
              recover this data.
            </p>

            <div className={styles.field}>
              <label htmlFor="deletePassword">
                Confirm your password
              </label>

              <input
                id="deletePassword"
                type="password"
                value={deletePassword}
                onChange={(event) =>
                  setDeletePassword(event.target.value)
                }
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />
            </div>

            {deleteError && (
              <p className={styles.error}>{deleteError}</p>
            )}

            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={closeDeleteConfirmation}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                type="button"
                className={styles.confirmDeleteButton}
                onClick={handleDeleteAccount}
                disabled={deleting || !deletePassword}
              >
                {deleting ? (
                  <Loader2
                    size={17}
                    className={styles.spinner}
                  />
                ) : (
                  <Trash2 size={17} />
                )}

                {deleting ? "Deleting..." : "Delete permanently"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
