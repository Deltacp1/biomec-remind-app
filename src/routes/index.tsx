import { useState, useCallback, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Settings, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sistema de Lembretes - PET Biomecanica" },
      { name: "description", content: "Cadastro e acompanhamento de atividades do PET Biomecanica" },
      { property: "og:title", content: "Sistema de Lembretes - PET Biomecanica" },
      { property: "og:description", content: "Cadastro e acompanhamento de atividades do PET Biomecanica" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

type Importance = "Baixa" | "Média" | "Alta" | "Urgente";

interface Activity {
  id: string | number;
  titulo: string;
  descricao: string;
  responsavel: string;
  data: string;
  importancia: Importance;
}

const importanceConfig: Record<
  Importance,
  { bg: string; text: string }
> = {
  Baixa: { bg: "bg-[#22C55E]", text: "text-white" },
  Média: { bg: "bg-[#D97706]", text: "text-white" },
  Alta: { bg: "bg-[#F97316]", text: "text-white" },
  Urgente: { bg: "bg-[#EF4444]", text: "text-white" },
};

function formatDateBR(dateStr: string): string {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-");
  return `${day}/${month}/${year}`;
}

function isWithinTwoDays(dateStr: string): boolean {
  if (!dateStr) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const activityDate = new Date(dateStr + "T00:00:00");
  const diffMs = activityDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return diffDays >= 0 && diffDays <= 2;
}

function Index() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    responsible: "",
    date: "",
    importance: "" as Importance | "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const fetchActivities = useCallback(async () => {
    const { data, error } = await supabase
      .from("atividades")
      .select("*")
      .order("id", { ascending: false });

    if (error) {
      toast.error("Erro ao carregar atividades", {
        description: "Verifique as permissões da tabela no Supabase.",
      });
    } else {
      setActivities((data as Activity[]) ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  const handleChange = useCallback(
    (field: keyof typeof form, value: string) => {
      setForm((prev) => ({ ...prev, [field]: value }));
      if (errors[field]) {
        setErrors((prev) => {
          const next = { ...prev };
          delete next[field];
          return next;
        });
      }
    },
    [errors]
  );

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!form.title.trim()) newErrors.title = "Campo obrigatório";
    if (!form.description.trim()) newErrors.description = "Campo obrigatório";
    if (!form.responsible.trim()) newErrors.responsible = "Campo obrigatório";
    if (!form.date) newErrors.date = "Campo obrigatório";
    if (!form.importance) newErrors.importance = "Campo obrigatório";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSaving(true);

    const { error } = await supabase.from("atividades").insert({
      titulo: form.title.trim(),
      descricao: form.description.trim(),
      responsavel: form.responsible.trim(),
      data: form.date,
      importancia: form.importance,
    });

    setSaving(false);

    if (error) {
      toast.error("Erro ao salvar atividade", {
        description: "Verifique as permissões da tabela no Supabase.",
      });
      return;
    }

    toast.success("Atividade salva com sucesso!");
    setForm({
      title: "",
      description: "",
      responsible: "",
      date: "",
      importance: "",
    });
    fetchActivities();
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F3F4F6]">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">
              Sistema de Lembretes
            </h1>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100">
              <Settings className="h-5 w-5 text-gray-600" />
            </div>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          {/* Form Card */}
          <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-200 sm:p-8">
            <h2 className="mb-6 text-center text-xl font-bold text-gray-900">
              Cadastro de Atividade
            </h2>

            <div className="space-y-5">
              <div>
                <Label htmlFor="title" className="text-sm font-medium text-gray-700">
                  Atividade
                </Label>
                <Input
                  id="title"
                  value={form.title}
                  onChange={(e) => handleChange("title", e.target.value)}
                  placeholder="Digite o título da atividade"
                  className={cn(
                    "mt-1.5 min-h-[44px]",
                    errors.title && "border-red-500 focus-visible:ring-red-500"
                  )}
                />
                {errors.title && (
                  <p className="mt-1 text-xs text-red-500">{errors.title}</p>
                )}
              </div>

              <div>
                <Label htmlFor="description" className="text-sm font-medium text-gray-700">
                  Descrição
                </Label>
                <Textarea
                  id="description"
                  value={form.description}
                  onChange={(e) => handleChange("description", e.target.value)}
                  placeholder="Descreva os detalhes da atividade"
                  rows={3}
                  className={cn(
                    "mt-1.5 min-h-[44px] resize-none",
                    errors.description && "border-red-500 focus-visible:ring-red-500"
                  )}
                />
                {errors.description && (
                  <p className="mt-1 text-xs text-red-500">{errors.description}</p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <Label htmlFor="responsible" className="text-sm font-medium text-gray-700">
                    Responsável
                  </Label>
                  <Input
                    id="responsible"
                    value={form.responsible}
                    onChange={(e) => handleChange("responsible", e.target.value)}
                    placeholder="Nome do responsável"
                    className={cn(
                      "mt-1.5 min-h-[44px]",
                      errors.responsible && "border-red-500 focus-visible:ring-red-500"
                    )}
                  />
                  {errors.responsible && (
                    <p className="mt-1 text-xs text-red-500">{errors.responsible}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="date" className="text-sm font-medium text-gray-700">
                    Data
                  </Label>
                  <Input
                    id="date"
                    type="date"
                    value={form.date}
                    onChange={(e) => handleChange("date", e.target.value)}
                    className={cn(
                      "mt-1.5 min-h-[44px]",
                      errors.date && "border-red-500 focus-visible:ring-red-500"
                    )}
                  />
                  {errors.date && (
                    <p className="mt-1 text-xs text-red-500">{errors.date}</p>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="importance" className="text-sm font-medium text-gray-700">
                  Importância
                </Label>
                <Select
                  value={form.importance}
                  onValueChange={(value) => handleChange("importance", value as Importance)}
                >
                  <SelectTrigger
                    id="importance"
                    className={cn(
                      "mt-1.5 w-full min-h-[44px]",
                      errors.importance && "border-red-500 focus:ring-red-500"
                    )}
                  >
                    <SelectValue placeholder="Selecione a importância" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Baixa">Baixa</SelectItem>
                    <SelectItem value="Média">Média</SelectItem>
                    <SelectItem value="Alta">Alta</SelectItem>
                    <SelectItem value="Urgente">Urgente</SelectItem>
                  </SelectContent>
                </Select>
                {errors.importance && (
                  <p className="mt-1 text-xs text-red-500">{errors.importance}</p>
                )}
              </div>

              <div className="flex flex-col justify-end pt-2 sm:flex-row">
                <Button
                  onClick={handleSubmit}
                  disabled={saving}
                  className="w-full bg-[#1A56DB] px-6 text-white hover:bg-[#1A56DB]/90 sm:w-auto"
                >
                  {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {saving ? "Salvando..." : "Salvar atividade"}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Panel */}
        <div className="mx-auto mt-10 max-w-6xl">
          <h2 className="mb-6 text-center text-xl font-bold text-gray-900">Painel</h2>

          {loading ? (
            <div className="flex justify-center rounded-xl border border-dashed border-gray-300 bg-white py-12">
              <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
            </div>
          ) : activities.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-300 bg-white py-12 text-center">
              <p className="text-sm text-gray-500">
                Nenhuma atividade cadastrada. Preencha o formulário acima para adicionar.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {activities.map((activity) => {
                const urgent = isWithinTwoDays(activity.data);
                const config =
                  importanceConfig[activity.importancia] ?? importanceConfig.Baixa;
                return (
                  <div
                    key={activity.id}
                    className={cn(
                      "flex flex-col rounded-xl bg-[#F5C518] p-5 shadow-sm transition-transform hover:scale-[1.02]",
                      urgent && "animate-pulse-border border-2 border-red-500"
                    )}
                  >
                    <h3 className="text-base font-bold text-[#1a1a1a] leading-snug">
                      {activity.titulo}
                    </h3>
                    <p className="mt-2 text-sm text-[#1a1a1a] leading-relaxed">
                      {activity.descricao}
                    </p>

                    <div className="mt-4 flex items-center gap-2">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
                          config.bg,
                          config.text
                        )}
                      >
                        {activity.importancia}
                      </span>
                    </div>

                    <div className="mt-3 space-y-1 text-xs text-[#1a1a1a]">
                      <p>
                        <span className="font-medium text-[#1a1a1a]">• Responsável:</span>{" "}
                        {activity.responsavel}
                      </p>
                      <p>
                        <span className="font-medium text-[#1a1a1a]">• Data:</span>{" "}
                        {formatDateBR(activity.data)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-[#1E3A8A]">
        <div className="mx-auto max-w-6xl px-4 py-5 text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-white">
            PET BIOMECANICA
          </p>
        </div>
      </footer>
    </div>
  );
}
