"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { InlineFeedback } from "@/components/feedback/inline-feedback";
import { FormField } from "@/components/forms/form-field";
import { TextInput } from "@/components/forms/text-input";
import { BrandBlock } from "@/components/layout/brand-block";
import { ThemeSwitch } from "@/components/ui/theme-switch";
import {
  getReasonCodeCopy,
  getReasonCodeRequestId,
  getSessionStatusCopy,
} from "@/lib/errors/reason-code-copy";
import { useThemePreference } from "@/lib/theme/use-theme-preference";
import { useLoginMutation } from "@/modules/auth/auth.hooks";
import { resolveSafeNextPath } from "@/modules/session/safe-next";
import { sessionStore } from "@/stores/session.store";
import styles from "./LoginForm.module.css";

export function LoginForm({
  nextPath,
  sessionRequestId,
  sessionStatus,
}: {
  nextPath?: string;
  sessionRequestId?: string;
  sessionStatus?: string;
}) {
  const router = useRouter();
  const emailRef = useRef<HTMLInputElement | null>(null);
  const passwordRef = useRef<HTMLInputElement | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const { theme, setTheme } = useThemePreference();
  const loginMutation = useLoginMutation();

  const errorCopy = useMemo(() => {
    if (validationError) {
      return validationError;
    }

    const sessionCopy = getSessionStatusCopy(sessionStatus);
    if (sessionCopy) {
      return sessionCopy;
    }

    return getReasonCodeCopy(loginMutation.error, "No pudimos conectar con InflightOS.");
  }, [loginMutation.error, sessionStatus, validationError]);

  const feedbackRequestId = getReasonCodeRequestId(loginMutation.error) ?? sessionRequestId;

  return (
    <div className={styles.page}>
      <Card className={styles.card}>
        <CardBody className={styles.body}>
          <div className={styles.header}>
            <BrandBlock subtitle="Operational ERP" />
            <ThemeSwitch onChange={setTheme} theme={theme} />
          </div>

          <div className={styles.copy}>
            <h1>Inicia sesion</h1>
            <p>Accede al contexto operativo y recupera tu sesion web segura.</p>
          </div>

          {(validationError || loginMutation.isError || sessionStatus) ? (
            <InlineFeedback
              description={feedbackRequestId ? `Request ID: ${feedbackRequestId}` : undefined}
              role="alert"
              title={errorCopy}
              tone="danger"
            />
          ) : null}

          <form
            className={styles.form}
            onSubmit={(event) => {
              event.preventDefault();
              setValidationError(null);

              if (!email.trim()) {
                setValidationError("Ingresa tu correo.");
                emailRef.current?.focus();
                return;
              }

              if (!password.trim()) {
                setValidationError("Ingresa tu contrasena.");
                passwordRef.current?.focus();
                return;
              }

              loginMutation.mutate(
                {
                  email: email.trim(),
                  password,
                },
                {
                  onSuccess: async (result) => {
                    sessionStore.getState().setAuthenticated(result.accessToken);
                    const safeNextPath = resolveSafeNextPath(nextPath);
                    router.replace(safeNextPath || "/dashboard");
                  },
                },
              );
            }}
          >
            <FormField error={validationError && !email.trim() ? validationError : undefined} label="Correo" required>
              <TextInput autoComplete="email" autoFocus onChange={(event) => setEmail(event.target.value)} ref={emailRef} type="email" value={email} />
            </FormField>

            <FormField error={validationError && email.trim() && !password.trim() ? validationError : undefined} label="Contrasena" required>
              <div className={styles.passwordRow}>
                <TextInput autoComplete="current-password" onChange={(event) => setPassword(event.target.value)} ref={passwordRef} type={showPassword ? "text" : "password"} value={password} />
                <Button aria-label={showPassword ? "Ocultar contrasena" : "Mostrar contrasena"} onClick={() => setShowPassword((current) => !current)} variant="ghost">
                  {showPassword ? "Ocultar" : "Mostrar"}
                </Button>
              </div>
            </FormField>

            <Button disabled={loginMutation.isPending} type="submit" variant="primary">
              {loginMutation.isPending ? "Entrando..." : "Entrar"}
            </Button>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
