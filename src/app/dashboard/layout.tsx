
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BriefcaseBusiness,
  Camera,
  CircuitBoard,
  LayoutDashboard,
  LogOut,
  Settings,
  TrendingUp,
} from "lucide-react";

import styles from "./layout.module.scss";

const navigation = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Applications",
    href: "/dashboard/applications",
    icon: BriefcaseBusiness,
  },
  {
    label: "Board",
    href: "/dashboard/board",
    icon: CircuitBoard,
  },
  {
    label: "Interviews",
    href: "/dashboard/interviews",
    icon: Camera,
  },
  {
    label: "Analytics",
    href: "/dashboard/analytics",
    icon: TrendingUp,
  },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const [userName, setUserName] = useState("User");

  useEffect(() => {
    const token = localStorage.getItem("hireflow_token");

    if (!token) {
      router.replace("/login");
      return;
    }

    const storedUser = localStorage.getItem("hireflow_user");

    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        setUserName(user.name || "User");
      } catch {
        localStorage.removeItem("hireflow_user");
      }
    }

    function handleUserUpdate() {
  const storedUser = localStorage.getItem("hireflow_user");

  if (storedUser) {
    try {
      const user = JSON.parse(storedUser);
      setUserName(user.name || "User");
    } catch {
      localStorage.removeItem("hireflow_user");
    }
  }
}

window.addEventListener("hireflow:user-updated", handleUserUpdate);

return () => {
  window.removeEventListener("hireflow:user-updated", handleUserUpdate);
};
  }, [router]);

  function handleLogout() {
    localStorage.removeItem("hireflow_token");
    localStorage.removeItem("hireflow_user");
    router.replace("/login");
  }

  return (
    <div className={styles.dashboardLayout}>
      <aside className={styles.sidebar}>
        <Link href="/dashboard" className={styles.logo}>
          HireFlow<span>.</span>
        </Link>

        <div className={styles.workspaceLabel}>
          WORKSPACE
        </div>

        <nav className={styles.navigation}>
          {navigation.map((item) => {
            const Icon = item.icon;

            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={
                  isActive
                    ? styles.activeLink
                    : styles.navLink
                }
              >
                <Icon size={19} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className={styles.sidebarBottom}>
          <div className={styles.userInfo}>
            <div className={styles.avatar}>
              {userName.charAt(0).toUpperCase()}
            </div>

            <div className={styles.userDetails}>
              <strong>{userName}</strong>
              <span>Personal workspace</span>
            </div>
          </div>

          <button
            type="button"
            className={styles.navLink}
            onClick={() =>
              router.push("/dashboard/settings")
            }
          >
            <Settings size={19} />
            Settings
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className={styles.logout}
          >
            <LogOut size={19} />
            Log out
          </button>
        </div>
      </aside>

      <div className={styles.content}>
        {children}
      </div>
    </div>
  );
}
