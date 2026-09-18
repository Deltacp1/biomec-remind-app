import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CalendarDays, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import {
  type Activity,
  importanceConfig,
  formatDateBR,
  fetchActivities,
  activityProgress,
  activityResponsibles,
} from "@/lib/activities";

export const Route = createFileRoute("/semana")({
  head: () => ({
    meta: [
      { title: "Atividades da Semana - PET Biomecanica" },
      {
        name: "description",
        content: "Atividades do PET Biomecanica organizadas dia a dia na semana atual",
      },
      { property: "og:title", content: "Atividades da Semana - PET Biomecanica" },
      {
        property: "og:description",
        content: "Atividades do PET Biomecanica organizadas dia a dia na semana atual",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: WeekPage,
});

const WEEKDAYS = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];

function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Semana atual: de domingo a sábado. */
function currentWeekDays(): Date[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const sunday = new Date(today);
  sunday.setDate(today.getDate() - today.getDay());
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(sunday);
    d.setDate(sunday.getDate() + i);
    return d;
  });
}

function WeekPage() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchActivities()
      .then(setActivities)
      .catch(() =>
        toast.error("Erro ao carregar atividades", {
          description: "Verifique as permissões da tabela no Supabase.",
        })
      )
      .finally(() => setLoading(false));
  }, []);

  const days = currentWeekDays();
  const todayISO = toISODate(new Date());
  const first = toISODate(days[0]);
  const last = toISODate(days[6]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F3F4F6]">
      <header className="bg-white border-b border-gray-200">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">
              Atividades da Semana
            </h1>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100">
              <CalendarDays className="h-5 w-5 text-gray-600" />
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <p className="mb-6 text-center text-sm text-gray-500">
            Semana de {formatDateBR(first)} a {formatDateBR(last)}
          </p>

          {loading ? (
            <div className="flex justify-center rounded-xl border border-dashed border-gray-300 bg-white py-12">
              <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
            </div>
          ) : (
            <div className="space-y-5">
              {days.map((day) => {
                const iso = toISODate(day);
                const dayActivities = activities.filter((a) => a.data === iso);
                const isToday = iso === todayISO;

                return (
                  <section
                    key={iso}
                    className={cn(
                      "rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-200",
                      isToday && "ring-2 ring-[#1A56DB]"
                    )}
                  >
                    <div className="mb-4 flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-bold text-gray-900">
                        {WEEKDAYS[day.getDay()]}
                      </h2>
                      <span className="text-sm text-gray-500">{formatDateBR(iso)}</span>
                      {isToday && (
                        <span className="rounded-full bg-[#1A56DB] px-2.5 py-0.5 text-xs font-semibold text-white">
                          Hoje
                        </span>
                      )}
                    </div>

                    {dayActivities.length === 0 ? (
                      <p className="text-sm text-gray-500">Nenhuma atividade neste dia.</p>
                    ) : (
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {dayActivities.map((activity) => {
                          const config =
                            importanceConfig[activity.importancia] ?? importanceConfig.Baixa;
                          const progress = activityProgress(activity);
                          return (
                            <div
                              key={activity.id}
                              className={cn(
                                "relative flex flex-col rounded-xl bg-[#FFEA79] p-4 shadow-sm",
                                activity.concluida && "ring-2 ring-[#22C55E]"
                              )}
                            >
                              {activity.concluida && (
                                <span
                                  className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-[#22C55E] text-white"
                                  title="Atividade concluída"
                                  aria-label="Atividade concluída"
                                >
                                  <Check className="h-4 w-4" />
                                </span>
                              )}
                              <h3 className={cn("break-words text-sm font-bold text-[#1a1a1a] [overflow-wrap:anywhere]", activity.concluida && "pr-9")}>
                                {activity.titulo}
                              </h3>
                              <p className="mt-1.5 whitespace-pre-wrap break-words text-xs text-[#1a1a1a] leading-relaxed [overflow-wrap:anywhere]">
                                {activity.descricao}
                              </p>
                              <span
                                className={cn(
                                  "mt-3 inline-flex w-fit items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
                                  config.bg,
                                  config.text
                                )}
                              >
                                {activity.importancia}
                              </span>
                              <p className="mt-2 break-words text-xs text-[#1a1a1a] [overflow-wrap:anywhere]">
                                <span className="font-medium">• Responsável:</span>{" "}
                                {activityResponsibles(activity).join(", ")}
                              </p>
                              {!activity.concluida && activityResponsibles(activity).length > 1 && (
                                <div className="mt-3">
                                  <div className="mb-1 flex items-center justify-between text-[11px] font-medium text-gray-700">
                                    <span>Progresso</span><span>{progress}%</span>
                                  </div>
                                  <div className="h-2 overflow-hidden rounded-full bg-gray-300" role="progressbar" aria-label={`${progress}% concluído`} aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
                                    <div className="h-full bg-gray-600 transition-[width]" style={{ width: `${progress}%` }} />
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </section>
                );
              })}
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
