import type { ReactNode } from "react";

export default function AgentAssistLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50 text-zinc-900">
      {children}
    </div>
  );
}