import { Link, useRouterState } from "@tanstack/react-router";
import { ClipboardList, CalendarDays, ListChecks } from "lucide-react";

import { cn } from "@/lib/utils";

const items = [
  { title: "Cadastro e Painel", to: "/", icon: ClipboardList },
  { title: "Atividades da semana", to: "/semana", icon: CalendarDays },
  { title: "Atividades concluídas", to: "/concluidas", icon: ListChecks },
] as const;

export function AppSidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-16 flex-col bg-[#1E3A8A] py-4 lg:w-56">
      <div className="mb-6 px-3 lg:px-4">
        <span className="hidden text-sm font-bold uppercase tracking-wider text-white lg:block">
          PET Biomecanica
        </span>
        <span className="block text-center text-sm font-bold text-white lg:hidden">PB</span>
      </div>

      <nav className="flex flex-col gap-1 px-2">
        {items.map((item) => {
          const active = pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              title={item.title}
              className={cn(
                "flex min-h-[44px] items-center gap-3 rounded-lg px-3 text-sm font-medium text-white transition-colors",
                "justify-center lg:justify-start",
                active ? "bg-[#1A56DB]" : "hover:bg-white/10"
              )}
            >
              <item.icon className="h-5 w-5 shrink-0 text-white" />
              <span className="hidden lg:inline">{item.title}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
