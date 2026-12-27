import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import styles from "./shell.module.css";

export const metadata: Metadata = {
  title: { default: "Dular", template: "%s · Dular" },
  description: "Serviços domésticos e montagem de móveis no Dular.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FBFAFF",
};

export default function AppLayout({ children }: { children: ReactNode }) {
  return <div className={styles.shell}>{children}</div>;
}
