import { SignInForm } from "@/components/auth/sign-in-form";

type Props = {
  searchParams: Promise<{ callbackUrl?: string }>;
};

export default async function SignInPage(props: Props) {
  const searchParams = await props.searchParams;
  const callbackUrl = searchParams.callbackUrl?.startsWith("/") ? searchParams.callbackUrl : "/admin";

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-16">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8 shadow-sm">
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-50">Sign in</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Use the admin credentials configured on the server.
        </p>
        <div className="mt-6">
          <SignInForm callbackUrl={callbackUrl} />
        </div>
      </div>
    </div>
  );
}
