import { LoginForm } from "@/components/auth/LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const nextPath = (await searchParams).next;

  return <LoginForm nextPath={Array.isArray(nextPath) ? nextPath[0] : nextPath} />;
}
