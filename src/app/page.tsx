import { getSession } from "@/lib/auth";
import { AppShell } from "@/components/field/app-shell";

// Server component: reads the session cookie and hands it to the client
// AppShell so there's no auth flash on first paint.
export default async function Page() {
  const session = await getSession();
  return <AppShell initialSession={session} />;
}
