import { SessionProvider } from "next-auth/react";
import { Sidebar } from "@/components/sidebar";
import { Header } from "@/components/header";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SessionProvider>
      <div className="flex min-h-screen bg-background-light">
        <Sidebar />
        <main className="flex-1 min-w-0">
          <Header />
          <div className="p-8">{children}</div>
        </main>
      </div>
    </SessionProvider>
  );
}
