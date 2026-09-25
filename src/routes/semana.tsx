import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CalendarDays, Check, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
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
const SHORT_WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const monthFormatter = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" });

function calendarDays(month: Date): (Date | null)[] {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const count = new Date(year, monthIndex + 1, 0).getDate();
  const days = [
    ...Array.from({ length: new Date(year, monthIndex, 1).getDay() }, () => null),
    ...Array.from({ length: count }, (_, index) => new Date(year, monthIndex, index + 1)),
  ];
  return [...days, ...Array.from({ length: (7 - (days.length % 7)) % 7 }, () => null)];
}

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
  const [view, setView] = useState<"week" | "month">("week");
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState<string | null>(() => toISODate(new Date()));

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
  const monthDays = calendarDays(selectedMonth);
  const selectedActivities = selectedDate ? (activitiesByDatePlaceholder()) : [];
  const activitiesByDate = new Map<string, Activity[]>();
  for (const activity of activities) {
    const dated = activitiesByDate.get(activity.data) ?? [];
    dated.push(activity);
    activitiesByDate.set(activity.data, dated);
  }
  const changeMonth = (offset: number) =>
    setSelectedMonth((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1));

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
          <div className="mb-6 flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
            <div className="flex rounded-md border border-border bg-background p-1" role="group" aria-label="Visualização das atividades">
              <Button type="button" size="sm" variant={view === "week" ? "default" : "ghost"} aria-pressed={view === "week"} onClick={() => setView("week")}>Semana</Button>
              <Button type="button" size="sm" variant={view === "month" ? "default" : "ghost"} aria-pressed={view === "month"} onClick={() => setView("month")}>Mês</Button>
            </div>
            {view === "week" ? (
              <p className="text-sm text-muted-foreground">Semana de {formatDateBR(first)} a {formatDateBR(last)}</p>
            ) : (
              <div className="flex w-full items-center justify-between gap-2 sm:w-auto" aria-label="Navegação mensal">
                <Button type="button" size="icon" variant="outline" aria-label="Mês anterior" title="Mês anterior" onClick={() => changeMonth(-1)}><ChevronLeft /></Button>
                <h2 className="min-w-40 text-center text-base font-bold text-foreground" aria-live="polite">{monthFormatter.format(selectedMonth).replace(/^./, (letter) => letter.toUpperCase())}</h2>
                <Button type="button" size="icon" variant="outline" aria-label="Próximo mês" title="Próximo mês" onClick={() => changeMonth(1)}><ChevronRight /></Button>
                <Button type="button" size="sm" variant="outline" onClick={() => { const now = new Date(); setSelectedMonth(new Date(now.getFullYear(), now.getMonth(), 1)); }}>Hoje</Button>
              </div>
            )}
          </div>

          {loading ? (
            <div className="flex justify-center rounded-xl border border-dashed border-gray-300 bg-white py-12">
              <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
            </div>
          ) : view === "month" ? (
            <>
              <div className="hidden overflow-hidden rounded-md border border-border bg-background md:block">
                <div className="grid grid-cols-7 border-b border-border bg-muted">
                  {SHORT_WEEKDAYS.map((name) => <div key={name} className="px-2 py-3 text-center text-xs font-semibold text-muted-foreground">{name}</div>)}
                </div>
                <div className="grid grid-cols-7">
                  {monthDays.map((day, index) => {
                    if (!day) return <div key={`blank-${index}`} className="min-h-32 border-b border-r border-border bg-muted/40" aria-hidden="true" />;
                    const iso = toISODate(day);
                    const dated = activitiesByDate.get(iso) ?? [];
                    return (
                      <div key={iso} className={cn("min-h-32 min-w-0 border-b border-r border-border p-2", iso === todayISO && "bg-accent/70")} aria-label={`${formatDateBR(iso)}: ${dated.length} ${dated.length === 1 ? "atividade" : "atividades"}`}>
                        <span className={cn("mb-2 inline-flex size-7 items-center justify-center rounded-full text-sm font-semibold text-foreground", iso === todayISO && "bg-primary text-primary-foreground")}>{day.getDate()}</span>
                        <div className="space-y-1">
                          {dated.map((activity) => (
                            <div key={activity.id} className="min-w-0 rounded-sm bg-pet-gold px-2 py-1.5 text-card-foreground" title={`${activity.titulo} — ${activity.importancia}${activity.concluida ? " — Concluída" : ""}`}>
                              <span className="flex min-w-0 items-start gap-1 text-xs font-semibold">
                                {activity.concluida && <Check className="mt-0.5 size-3 shrink-0" aria-label="Concluída" />}
                                <span className="min-w-0 break-words [overflow-wrap:anywhere]">{activity.titulo}</span>
                              </span>
                              <span className="mt-1 block text-[11px]">{activity.importancia}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="space-y-3 md:hidden">
                {monthDays.filter((day): day is Date => day !== null).filter((day) => (activitiesByDate.get(toISODate(day))?.length ?? 0) > 0 || toISODate(day) === todayISO).map((day) => {
                  const iso = toISODate(day);
                  const dated = activitiesByDate.get(iso) ?? [];
                  return (
                    <section key={iso} className={cn("border-l-4 border-border bg-background px-4 py-3", iso === todayISO && "border-primary")}>
                      <h3 className="mb-2 text-sm font-bold text-foreground">{WEEKDAYS[day.getDay()]}, {formatDateBR(iso)}{iso === todayISO && <span className="ml-2 text-primary">Hoje</span>}</h3>
                      {dated.length === 0 ? <p className="text-sm text-muted-foreground">Nenhuma atividade neste dia.</p> : (
                        <div className="space-y-2">
                          {dated.map((activity) => (
                            <div key={activity.id} className="min-w-0 rounded-sm bg-pet-gold p-3 text-card-foreground">
                              <div className="flex items-start gap-2 text-sm font-semibold">
                                {activity.concluida && <Check className="mt-0.5 size-4 shrink-0" aria-label="Concluída" />}
                                <span className="min-w-0 break-words [overflow-wrap:anywhere]">{activity.titulo}</span>
                              </div>
                              <p className="mt-1 text-xs">{activity.importancia} · {activityResponsibles(activity).join(", ")}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </section>
                  );
                })}
                {monthDays.filter((day): day is Date => day !== null).every((day) => (activitiesByDate.get(toISODate(day))?.length ?? 0) === 0) && !monthDays.some((day) => day && toISODate(day) === todayISO) && (
                  <p className="py-10 text-center text-sm text-muted-foreground">Nenhuma atividade neste mês.</p>
                )}
              </div>
            </>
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
