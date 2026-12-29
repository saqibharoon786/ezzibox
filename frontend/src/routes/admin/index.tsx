import { createFileRoute, redirect } from "@tanstack/react-router";

import { AdminDashboard } from "@/components/admin-dashboard";
import { getAdminDashboard, getAdminSession } from "@/lib/api";

export const Route = createFileRoute("/admin/")({
  beforeLoad: async () => {
    const session = await getAdminSession();
    if (!session.authenticated) throw redirect({ to: "/admin/login" });
  },
  loader: () => getAdminDashboard(),
  head: () => ({
    meta: [{ title: "Superadmin | Ezzibox" }, { name: "robots", content: "noindex" }],
  }),
  component: AdminPage,
});

function AdminPage() {
  const data = Route.useLoaderData();
  return <AdminDashboard data={data} />;
}
