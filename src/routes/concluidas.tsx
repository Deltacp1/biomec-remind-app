import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, CheckCircle2, Loader2, RotateCcw, UserCheck } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import {
  type Activity,
  activityProgress,
  activityResponsibles,
  fetchActivities,
  formatDateBR,
  importanceConfig,
  toggleActivityForResponsible,
} from "@/lib/activities";

export const Route = createFileRoute("/concluidas")({
  head: () => ({
    meta: [
      { title: "Atividades Concluídas - PET Biomecanica" },
      { name: "description", content: "Histórico de atividades concluídas do PET Biomecanica" },
      { property: "og:title", content: "Atividades Concluídas - PET Biomecanica" },
      {
        property: "og:description",
        content: "Histórico de atividades concluídas do PET Biomecanica",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CompletedPage,
});

function CompletedPage() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | number | null>(null);

  useEffect(() => {
    fetchActivities()
      .then((items) => setActivities(items.filter((activity) => activity.concluida)))
      .catch(() => toast.error("Erro ao carregar atividades concluídas"))
      .finally(() => setLoading(false));
  }, []);

  const toggleResponsible = async (activity: Activity, responsible: string) => {
    setUpdatingId(activity.id);
    try {
      const updated = await toggleActivityForResponsible(activity, responsible);
      setActivities((current) =>
        updated.concluida
          ? current.map((item) => (item.id === updated.id ? updated : item))
          : current.filter((item) => item.id !== updated.id),
      );
      toast.success(`Conclusão de ${responsible} desfeita`, {
        description: "A atividade voltou para o Painel.",
      });
    } catch {
      toast.error("Erro ao desfazer a conclusão", {
        description: "Execute o SQL atualizado de conclusão reversível.",
      });
    } finally {
      setUpdatingId(null);
    }
  };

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
                    <th className="px-4 py-3 text-right font-semibold">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {activities.map((activity) => {
                    const config = importanceConfig[activity.importancia] ?? importanceConfig.Baixa;
                    return (
                      <tr key={activity.id} className="text-gray-700">
                        <td className="whitespace-nowrap px-4 py-3">
                          {formatDateBR(activity.data)}
                        </td>
                        <td className="px-4 py-3 font-medium text-gray-900">{activity.titulo}</td>
                        <td className="px-4 py-3">{activity.responsavel}</td>
                        <td className="px-4 py-3">
                          <span
                            className={cn(
                              "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold",
                              config.bg,
                              config.text,
                            )}
                          >
                            {activity.importancia}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          {activity.concluida_em
                            ? new Intl.DateTimeFormat("pt-BR", {
                                dateStyle: "short",
                                timeStyle: "short",
                              }).format(new Date(activity.concluida_em))
                            : "—"}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={updatingId === activity.id}
                              >
                                {updatingId === activity.id ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <RotateCcw className="h-4 w-4" />
                                )}
                                Desfazer
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent align="end" className="w-72 p-3">
                              <div className="mb-3">
                                <p className="text-sm font-semibold text-gray-900">
                                  Retirar conclusão
                                </p>
                                <p className="text-xs text-gray-500">
                                  Escolha a pessoa. A atividade voltará ao Painel.
                                </p>
                              </div>
                              <div className="max-h-56 space-y-1 overflow-y-auto">
                                {activityResponsibles(activity).map((name) => {
                                  const done = activity.concluidos?.includes(name) ?? false;
                                  return (
                                    <Button
                                      key={name}
                                      type="button"
                                      variant="ghost"
                                      disabled={!done || updatingId === activity.id}
                                      onClick={() => toggleResponsible(activity, name)}
                                      className="flex min-h-10 w-full justify-start gap-3 px-2 text-left text-sm"
                                    >
                                      <span
                                        className={cn(
                                          "grid h-4 w-4 shrink-0 place-items-center rounded-sm border border-gray-500",
                                          done && "bg-gray-700 text-white",
                                        )}
                                      >
                                        {done && <Check className="h-3.5 w-3.5" />}
                                      </span>
                                      <span className="min-w-0 break-words">{name}</span>
                                      {done && (
                                        <UserCheck className="ml-auto h-4 w-4 text-[#22C55E]" />
                                      )}
                                    </Button>
                                  );
                                })}
                              </div>
                              <p className="mt-2 text-xs text-gray-500">
                                Progresso atual: {activityProgress(activity)}%
                              </p>
                            </PopoverContent>
                          </Popover>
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
          <p className="text-sm font-semibold uppercase tracking-wider text-white">
            PET BIOMECANICA
          </p>
        </div>
      </footer>
    </div>
  );
}
