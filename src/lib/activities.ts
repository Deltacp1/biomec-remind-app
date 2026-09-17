import { supabase } from "@/lib/supabase";

export type Importance = "Baixa" | "Média" | "Alta" | "Urgente";

export interface Activity {
  id: string | number;
  titulo: string;
  descricao: string;
  responsavel: string;
  email?: string | null;
  data: string;
  importancia: Importance;
  concluida?: boolean | null;
  concluida_em?: string | null;
}

export const importanceConfig: Record<Importance, { bg: string; text: string }> = {
  Baixa: { bg: "bg-[#22C55E]", text: "text-white" },
  Média: { bg: "bg-[#D97706]", text: "text-white" },
  Alta: { bg: "bg-[#F97316]", text: "text-white" },
  Urgente: { bg: "bg-[#EF4444]", text: "text-white" },
};

export function formatDateBR(dateStr: string): string {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-");
  return `${day}/${month}/${year}`;
}

export function isWithinTwoDays(dateStr: string): boolean {
  if (!dateStr) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const activityDate = new Date(dateStr + "T00:00:00");
  const diffDays = Math.ceil(
    (activityDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );
  return diffDays >= 0 && diffDays <= 2;
}

/** Lista as atividades em ordem cronológica (data mais próxima primeiro). */
export async function fetchActivities(): Promise<Activity[]> {
  const { data, error } = await supabase
    .from("atividades")
    .select("*")
    .order("data", { ascending: true });

  if (error) throw error;
  return (data as Activity[]) ?? [];
}

export async function deleteActivity(id: string | number): Promise<void> {
  const { error } = await supabase.from("atividades").delete().eq("id", id);
  if (error) throw error;
}

export async function completeActivity(id: string | number): Promise<void> {
  const { error } = await supabase
    .from("atividades")
    .update({ concluida: true, concluida_em: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
}

export async function updateActivity(
  id: string | number,
  activity: {
    titulo: string;
    descricao: string;
    responsavel: string;
    email?: string | null;
    data: string;
    importancia: Importance;
  }
): Promise<void> {
  const { error } = await supabase.from("atividades").update(activity).eq("id", id);
  if (error) throw error;
}
