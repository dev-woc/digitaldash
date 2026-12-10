import { loginAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return (
    <form action={loginAction} className="mx-auto mt-16 max-w-sm space-y-4">
      <h1 className="text-xl font-semibold">Admin login</h1>
      {error && (
        <p role="alert" className="rounded border border-red-500 p-2 text-sm text-red-500">
          Invalid password.
        </p>
      )}
      <label className="block text-sm">
        Password
        <input
          type="password"
          name="password"
          required
          autoComplete="current-password"
          className="mt-1 w-full rounded border border-neutral-600 bg-transparent p-2"
        />
      </label>
      <button type="submit" className="rounded bg-neutral-200 px-4 py-2 text-sm text-black">
        Sign in
      </button>
    </form>
  );
}
