import { redirect } from "next/navigation";
import LoginForm from "./LoginForm";
import { getAdminSession } from "@/lib/admin-auth";

export const metadata = {
  title: "Admin Login | Nikos Arvanitidis Photography",
};

export default async function AdminLoginPage() {
  const session = await getAdminSession();

  if (session) {
    redirect("/admin");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f4f0] px-5 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mb-4 text-4xl font-semibold tracking-[0.18em] text-neutral-950">
            NA
          </div>

          <h1 className="text-3xl font-medium text-neutral-950">
            Admin Login
          </h1>

          <p className="mt-2 text-sm text-neutral-500">
            Nikos Arvanitidis Photography
          </p>
        </div>

        <div className="rounded-2xl border border-black/10 bg-white p-7 shadow-sm sm:p-8">
          <LoginForm />
        </div>

        <p className="mt-6 text-center text-xs text-neutral-400">
          Secure administration area
        </p>
      </div>
    </main>
  );
}
