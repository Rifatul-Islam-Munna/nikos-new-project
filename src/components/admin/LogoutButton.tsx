import { logoutAdmin } from "@/app/admin/logout/actions";

export default function LogoutButton() {
  return (
    <form action={logoutAdmin}>
      <button
        type="submit"
        className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 transition hover:bg-red-50"
      >
        Logout
      </button>
    </form>
  );
}