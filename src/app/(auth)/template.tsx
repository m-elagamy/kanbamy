import { AuthTemplateShell } from "@/features/auth";

export default function AuthTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AuthTemplateShell>{children}</AuthTemplateShell>;
}
