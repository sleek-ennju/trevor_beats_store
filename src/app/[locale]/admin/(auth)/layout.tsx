

import { ForceDarkTheme } from "@/components/providers/force-dark-theme";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ForceDarkTheme>{children}</ForceDarkTheme>;
}