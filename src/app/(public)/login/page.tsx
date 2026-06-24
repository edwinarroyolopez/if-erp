import { LoginForm } from "@/components/auth/LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{
    next?: string | string[];
    session?: string | string[];
    requestId?: string | string[];
  }>;
}) {
  const resolvedSearchParams = await searchParams;
  const nextPath = resolvedSearchParams.next;
  const sessionReason = resolvedSearchParams.session;
  const requestId = resolvedSearchParams.requestId;

  return (
    <LoginForm
      nextPath={Array.isArray(nextPath) ? nextPath[0] : nextPath}
      sessionRequestId={Array.isArray(requestId) ? requestId[0] : requestId}
      sessionStatus={Array.isArray(sessionReason) ? sessionReason[0] : sessionReason}
    />
  );
}
