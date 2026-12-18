import { useEffect } from "react";
import { createFileRoute, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { saveReturnTo } from "@/lib/pending-intent";
import { Layout } from "@/components/Layout";
import { Spinner } from "@/components/States";
import { useAuthStore } from "@/store/auth.store";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  const token = useAuthStore((s) => s.token);
  const hydrated = useAuthStore((s) => s.hydrated);
  const navigate = useNavigate();
  const href = useRouterState({ select: (s) => s.location.href });

  useEffect(() => {
    if (hydrated && !token) {
      saveReturnTo(href);
      navigate({ to: "/login", replace: true });
    }
  }, [hydrated, token, navigate, href]);

  if (!hydrated || !token) {
    return (
      <Layout>
        <Spinner label="Comprobando tu sesión…" />
      </Layout>
    );
  }

  return <Outlet />;
}
