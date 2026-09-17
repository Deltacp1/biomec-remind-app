import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import {
  type Activity,
  fetchActivities,
  formatDateBR,
  importanceConfig,
} from "@/lib/activities";

export const Route = createFileRoute("/concluidas")({
  head: () => ({
    meta: [
      { title: "Atividades Concluídas - PET Biomecanica" },
      { name: "description", content: "Histórico de atividades concluídas do PET Biomecanica" },
      { property: "og:title", content: "Atividades Concluídas - PET Biomecanica" },
      { property: "og:description", content: "Histórico de atividades concluídas do PET Biomecanica" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CompletedPage,
});

function CompletedPage() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchActivities()
      .then((items) => setActivities(items.filter((activity) => activity.concluida)))
      .catch(() => toast.error("Erro ao carregar atividades concluídas"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[#F3F4F6]">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <h1 className="text-xl font-bold text-gray-900">Atividades concluídas</h1>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100">
            <CheckCircle2 className="h-5 w-5 text-[#22C55E]" />
          </div>
        </div>
      </header>

      <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
            </div>
          ) : activities.length === 0 ? (
            <div className="border border-dashed border-gray-300 bg-white py-12 text-center">
              <p className="text-sm text-gray-500">Nenhuma atividade foi concluída.</p>
            </div>
          ) : (
            <div className="overflow-x-auto border border-gray-200 bg-white shadow-sm">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="bg-[#1E3A8A] text-white">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Data</th>
                    <th className="px-4 py-3 font-semibold">Atividade</th>
                    <th className="px-4 py-3 font-semibold">Responsável</th>
                    <th className="px-4 py-3 font-semibold">Importância</th>
                    <th className="px-4 py-3 font-semibold">Concluída em</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {activities.map((activity) => {
                    const config = importanceConfig[activity.importancia] ?? importanceConfig.Baixa;
                    return (
                      <tr key={activity.id} className="text-gray-700">
                        <td className="whitespace-nowrap px-4 py-3">{formatDateBR(activity.data)}</td>
                        <td className="px-4 py-3 font-medium text-gray-900">{activity.titulo}</td>
                        <td className="px-4 py-3">{activity.responsavel}</td>
                        <td className="px-4 py-3">
                          <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold", config.bg, config.text)}>
                            {activity.importancia}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          {activity.concluida_em
                            ? new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(new Date(activity.concluida_em))
                            : "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      <footer className="bg-[#111827]">
        <div className="mx-auto max-w-6xl px-4 py-5 text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-white">PET BIOMECANICA</p>
        </div>
      </footer>
    </div>
  );
}