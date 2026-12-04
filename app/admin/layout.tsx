import type { Metadata } from "next";
import type { ReactNode } from "react";
import a from "@/src/admin/admin.module.css";

export const metadata: Metadata = {
  title: "Admin · Follow the Star",
  robots: { index: false, follow: false },
};

// Every admin page reads the signed-in session on each request.
export const instant = false;

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <div className={a.root}>{children}</div>;
}
