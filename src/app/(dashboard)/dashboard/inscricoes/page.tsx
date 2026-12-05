import ResourcePage from "@/components/ui/ResourcePage";
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) { return <ResourcePage k="registrations" sp={await searchParams} />; }
