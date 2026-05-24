import type { Metadata } from "next";

import { AdminLoginForm } from "@/components/admin/auth/admin-login-form";

export const metadata: Metadata = {
  title: "Admin Login | Trevor Beats",
  description: "Secure admin login for Trevor Beats dashboard.",
};

export default function AdminLoginPage() {
  return <AdminLoginForm />;
}