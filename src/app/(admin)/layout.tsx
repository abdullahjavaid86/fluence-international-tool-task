import { RequireSignIn } from "@/components/templates/RequireSignIn";

export default function AdminGroupLayout({ children }: LayoutProps<"/">) {
  return <RequireSignIn>{children}</RequireSignIn>;
}
