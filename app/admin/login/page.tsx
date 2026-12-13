import type { Metadata } from "next";
import { loginAction } from "../actions";
import { SignInButton } from "@/components/SignInButton";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return { title: "Admin login · DigitalDash" };
}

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
          className="mt-1 w-full rounded-md border border-gray-700 bg-gray-900 p-2 text-gray-100"
        />
      </label>
      <SignInButton />
    </form>
  );
}
