import { redirect } from "next/navigation";
import Sidebar from "@/components/dashboard/Sidebar";
import CreateOrgForm from "@/components/ui/CreateOrgForm";
import { getContext } from "@/services/session";
export default async function DashLayout({ children }: { children: React.ReactNode }) {
  const ctx = await getContext();
  if (!ctx) redirect("/login");
  return <div className="min-h-screen"><Sidebar /><main className="md:ml-64 p-4 pt-16 md:p-8">{ctx.orgId ? children : <CreateOrgForm />}</main></div>;
}
