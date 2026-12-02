import { RequireSignIn } from "@/components/templates/RequireSignIn";

export default function ProtectedLayout({ children }: LayoutProps<"/">) {
  return <RequireSignIn>{children}</RequireSignIn>;
}
