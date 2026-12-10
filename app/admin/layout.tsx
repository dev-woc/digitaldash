import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySession } from "@/lib/admin-session";
import { logoutAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const jar = await cookies();
  const authed = verifySession(jar.get(SESSION_COOKIE)?.value);
  // The login page lives under this layout; it renders without the admin chrome when signed out.
  if (!authed) {
    return <>{children}</>;
  }
  return (
    <div>
      <div className="mb-6 flex items-center justify-between border-b border-neutral-800 pb-3">
        <a href="/admin" className="font-semibold">
          Admin
        </a>
        <form action={logoutAction}>
          <button type="submit" className="text-sm underline">
            Log out
          </button>
        </form>
      </div>
      {children}
    </div>
  );
}
