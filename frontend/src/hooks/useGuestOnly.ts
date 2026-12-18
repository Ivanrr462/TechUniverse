import { useEffect, useRef } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useAuthStore } from "@/store/auth.store";

/**
 * Login y registro son para quien no ha entrado: con la sesión ya iniciada se va a la cuenta.
 * Devuelve una ref que el formulario marca al enviar, para no adelantarse a su propia redirección.
 */
export function useGuestOnly() {
  const token = useAuthStore((s) => s.token);
  const hydrated = useAuthStore((s) => s.hydrated);
  const navigate = useNavigate();
  const submitting = useRef(false);

  useEffect(() => {
    if (hydrated && token && !submitting.current) navigate({ to: "/cuenta", replace: true });
  }, [hydrated, token, navigate]);

  return submitting;
}
