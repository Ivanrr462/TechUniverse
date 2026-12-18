import { useState } from "react";
import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { completePendingIntent, peekPendingIntent, takeReturnTo } from "@/lib/pending-intent";
import { IntentNotice } from "@/components/IntentNotice";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Layout } from "@/components/Layout";
import { AuthShell, Field } from "@/components/Page";
import { buttonClass } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import { useGuestOnly } from "@/hooks/useGuestOnly";
import { getApiErrorMessage } from "@/lib/api";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Iniciar sesión | TechUniverse" },
      {
        name: "description",
        content: "Entra en tu cuenta de TechUniverse para ver tu cesta, tus favoritos y tus datos.",
      },
      { property: "og:title", content: "Iniciar sesión | TechUniverse" },
      { property: "og:description", content: "Entra en tu cuenta TechUniverse." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const submitting = useGuestOnly();

  const [intent] = useState(() => peekPendingIntent());

  const validate = () => {
    const next: Record<string, string> = {};
    if (!email.trim()) next.email = "Escribe tu correo electrónico";
    else if (!/^\S+@\S+\.\S+$/.test(email)) next.email = "Escribe un correo válido, como nombre@correo.com";
    if (!password) next.password = "Escribe tu contraseña";
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) document.getElementById(first)?.focus();
    return !first;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    submitting.current = true;
    setLoading(true);
    try {
      await signIn({ email, password });
      const returnTo = (await completePendingIntent(queryClient)) ?? takeReturnTo();
      if (returnTo) router.history.push(returnTo);
      else navigate({ to: "/cuenta" });
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Credenciales incorrectas"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <AuthShell
        title="Hola de nuevo."
        muted="Tu cesta te espera."
        lead="Entra con tu correo para ver tu cesta, tus favoritos y tus datos."
        featured={intent?.productId}
        notice={intent && <IntentNotice intent={intent} />}
        footer={
          <p>
            ¿Es tu primera vez?{" "}
            <Link to="/registro" className="link text-ink">
              Crea una cuenta
            </Link>
          </p>
        }
      >
        <form onSubmit={onSubmit} className="grid gap-5" noValidate>
          <Field
            id="email"
            label="Correo electrónico"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tu@correo.com"
            error={errors.email}
          />
          <Field
            id="password"
            label="Contraseña"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
          />
          <button type="submit" disabled={loading} className={buttonClass("primary", "lg", "mt-2 w-full")}>
            {loading && <Loader2 className="animate-spin" strokeWidth={1.5} />}
            {loading ? "Entrando…" : "Iniciar sesión"}
          </button>
        </form>
      </AuthShell>
    </Layout>
  );
}
