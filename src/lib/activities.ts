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
  responsaveis?: string[] | null;
  concluidos?: string[] | null;
}

export interface Student {
  id: string;
  nome: string;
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

export function activityResponsibles(activity: Activity): string[] {
  if (activity.responsaveis?.length) return activity.responsaveis;
  return activity.responsavel
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);
}

export function activityProgress(activity: Activity): number {
  const total = activityResponsibles(activity).length;
  if (!total) return activity.concluida ? 100 : 0;
  return Math.round(((activity.concluidos?.length ?? 0) / total) * 100);
}

export async function fetchStudents(): Promise<Student[]> {
  const { data, error } = await supabase.from("discentes").select("id, nome").order("nome");
  if (error) {
    if (error.code === "PGRST205" || error.code === "42P01") return [];
    throw error;
  }
  return (data as Student[]) ?? [];
}

export async function addStudent(nome: string): Promise<Student> {
  const cleanName = nome.trim().replace(/\s+/g, " ");
  const { data, error } = await supabase
    .from("discentes")
    .insert({ nome: cleanName })
    .select("id, nome")
    .single();
  if (error) throw error;
  return data as Student;
}

export async function completeActivityForResponsible(
  activity: Activity,
  responsible: string
): Promise<Activity> {
  const responsibles = activityResponsibles(activity);
  const completed = Array.from(new Set([...(activity.concluidos ?? []), responsible]));
  const finished = responsibles.length > 0 && completed.length >= responsibles.length;
  const patch = {
    concluidos: completed,
    concluida: finished,
    concluida_em: finished ? new Date().toISOString() : null,
  };
  const { data, error } = await supabase
    .from("atividades")
    .update(patch)
    .eq("id", activity.id)
    .select("*")
    .single();
  if (error) throw error;
  return data as Activity;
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
    responsaveis?: string[];
  }
): Promise<void> {
  const { error } = await supabase.from("atividades").update(activity).eq("id", id);
  if (error) throw error;
}
