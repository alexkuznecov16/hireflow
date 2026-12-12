import Link from 'next/link';
import styles from "./page.module.scss";
import {
  BriefcaseBusiness,
  ChartNoAxesCombined,
  Sparkles,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

const features = [
  "Track all your job applications",
  "Manage interviews in one place",
  "Understand your application progress",
  "Get AI-powered career insights",
];

export default function Home() {
  return (
    <main className={styles.page}>
      <nav className={styles.navbar}>
        <Link href="/" className={styles.logo}>
          <span className={styles.logoIcon}>
            <BriefcaseBusiness size={21} />
          </span>
          HireFlow
        </Link>

        <span className={styles.navLabel}>JOB SEARCH WORKSPACE</span>

        <a href='/login' className={styles.loginButton}>
          Sign in
        </a>
      </nav>

      <section className={styles.hero}>
        <div className={styles.badge}>
          <Sparkles size={14} />
          YOUR SMARTER JOB SEARCH STARTS HERE
        </div>

        <h1>
          Your next career move,
          <br />
          <span>under control.</span>
        </h1>

        <p className={styles.description}>
          Organise applications, track interviews, and understand
          your job search progress — all in one workspace.
        </p>

        <div className={styles.actions}>
          <a href='/register' className={styles.primaryButton}>
            Get started
            <ArrowRight size={17} />
          </a>

          {/* <button className={styles.secondaryButton}>
            Explore features
          </button> */}
        </div>

        <div className={styles.preview}>
          <div className={styles.previewHeader}>
            <div>
              <span className={styles.previewLabel}>YOUR WORKSPACE</span>
              <h2>Job search overview</h2>
            </div>

            <ChartNoAxesCombined size={22} />
          </div>

          <div className={styles.stats}>
            <div>
              <span>Total applications</span>
              <strong>24</strong>
            </div>

            <div>
              <span>Interviews</span>
              <strong>08</strong>
            </div>

            <div>
              <span>Offers</span>
              <strong>02</strong>
            </div>
          </div>

          <div className={styles.previewFooter}>
            <span>Application tracking made simple</span>
            <span className={styles.liveIndicator}>
              <span />
              Preview
            </span>
          </div>
        </div>

        <div className={styles.features}>
          {features.map((feature) => (
            <div key={feature} className={styles.feature}>
              <CheckCircle2 size={17} />
              {feature}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}