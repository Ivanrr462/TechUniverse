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

export const Route = createFileRoute("/registro")({
  head: () => ({
    meta: [
      { title: "Crear cuenta | TechUniverse" },
      {
        name: "description",
        content:
          "Crea tu cuenta en TechUniverse para guardar favoritos y mantener tu cesta entre visitas.",
      },
      { property: "og:title", content: "Crear cuenta | TechUniverse" },
      { property: "og:description", content: "Regístrate en TechUniverse en menos de un minuto." },
    ],
  }),
  component: RegisterPage,
});

function RegisterPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const submitting = useGuestOnly();
  const [intent] = useState(() => peekPendingIntent());

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const validate = () => {
    const next: Record<string, string> = {};
    if (form.name.trim().length < 3) next.name = "Escribe tu nombre (al menos 3 letras)";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Escribe un correo válido, como nombre@correo.com";
    if (form.password.length < 8) next.password = "Usa al menos 8 caracteres";
    if (form.password !== form.confirm) next.confirm = "Las contraseñas no coinciden";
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
      await signUp({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        password_confirmation: form.confirm,
      });
      const returnTo = (await completePendingIntent(queryClient)) ?? takeReturnTo();
      if (returnTo) router.history.push(returnTo);
      else navigate({ to: "/cuenta" });
    } catch (error) {
      toast.error(getApiErrorMessage(error, "No se pudo completar el registro"));
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { key: "name" as const, label: "Nombre y apellidos", type: "text", autoComplete: "name" },
    { key: "email" as const, label: "Correo electrónico", type: "email", autoComplete: "email", placeholder: "tu@correo.com" },
    { key: "password" as const, label: "Contraseña", type: "password", autoComplete: "new-password", hint: "Al menos 8 caracteres." },
    { key: "confirm" as const, label: "Repite la contraseña", type: "password", autoComplete: "new-password" },
  ];

  return (
    <Layout>
      <AuthShell
        title="Crea tu cuenta."
        muted="En menos de un minuto."
        lead="Con tu cuenta guardas favoritos y mantienes tu cesta entre visitas."
        featured={intent?.productId}
        notice={intent && <IntentNotice intent={intent} />}
        footer={
          <p>
            ¿Ya tienes cuenta?{" "}
            <Link to="/login" className="link text-ink">
              Inicia sesión
            </Link>
          </p>
        }
      >
        <form onSubmit={onSubmit} className="grid gap-5" noValidate>
          {fields.map((f) => (
            <Field
              key={f.key}
              id={f.key}
              label={f.label}
              type={f.type}
              autoComplete={f.autoComplete}
              placeholder={f.placeholder}
              hint={f.hint}
              value={form[f.key]}
              onChange={set(f.key)}
              error={errors[f.key]}
            />
          ))}
          <button type="submit" disabled={loading} className={buttonClass("primary", "lg", "mt-2 w-full")}>
            {loading && <Loader2 className="animate-spin" strokeWidth={1.5} />}
            {loading ? "Creando tu cuenta…" : "Crear cuenta"}
          </button>
        </form>
      </AuthShell>
    </Layout>
  );
}
