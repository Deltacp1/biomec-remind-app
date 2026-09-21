import { useState, useCallback, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Settings, Loader2, Trash2, Check, Pencil, Save, X, UserCheck } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { StudentPicker } from "@/components/StudentPicker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";
import {
  type Activity,
  type Importance,
  importanceConfig,
  formatDateBR,
  isWithinTwoDays,
  fetchActivities,
  deleteActivity,
  updateActivity,
  type Student,
  fetchStudents,
  activityResponsibles,
  activityProgress,
  toggleActivityForResponsible,
} from "@/lib/activities";
import { sendActivityEmail } from "@/lib/email.functions";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sistema de Lembretes - PET Biomecanica" },
      {
        name: "description",
        content: "Cadastro e acompanhamento de atividades do PET Biomecanica",
      },
      { property: "og:title", content: "Sistema de Lembretes - PET Biomecanica" },
      {
        property: "og:description",
        content: "Cadastro e acompanhamento de atividades do PET Biomecanica",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function CircularProgress({ value, compact = false }: { value: number; compact?: boolean }) {
  const safeValue = Math.min(100, Math.max(0, value));
  return (
    <div
      className={cn(
        "relative grid shrink-0 place-items-center rounded-full",
        compact ? "h-9 w-9" : "h-11 w-11",
      )}
      style={{
        background: `conic-gradient(var(--color-muted-foreground) ${safeValue * 3.6}deg, var(--color-muted) 0deg)`,
      }}
      role="progressbar"
      aria-valuenow={safeValue}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`${safeValue}% concluído`}
    >
      <div
        className={cn(
          "grid place-items-center rounded-full bg-white font-bold text-gray-700",
          compact ? "h-6 w-6 text-[8px]" : "h-8 w-8 text-[10px]",
        )}
      >
        {safeValue}%
      </div>
    </div>
  );
}

function Index() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | number | null>(null);
  const [completingId, setCompletingId] = useState<string | number | null>(null);
  const [editingId, setEditingId] = useState<string | number | null>(null);
  const [updatingId, setUpdatingId] = useState<string | number | null>(null);
  const [form, setForm] = useState({
    title: "",
    description: "",
    responsible: "",
    email: "",
    date: "",
    importance: "" as Importance | "",
  });
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    responsible: "",
    email: "",
    date: "",
    importance: "" as Importance | "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [editErrors, setEditErrors] = useState<Record<string, string>>({});

  const loadActivities = useCallback(async () => {
    try {
      setActivities((await fetchActivities()).filter((activity) => !activity.concluida));
    } catch {
      toast.error("Erro ao carregar atividades", {
        description: "Verifique as permissões da tabela no Supabase.",
      });
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadActivities();
    fetchStudents()
      .then(setStudents)
      .catch(() => toast.error("Erro ao carregar os discentes"));
  }, [loadActivities]);

  const selectedNames = form.responsible
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);
  const selectedEditNames = editForm.responsible
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);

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
    [errors],
  );

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!form.title.trim()) newErrors.title = "Campo obrigatório";
    else if (form.title.trim().length > 150) newErrors.title = "Use no máximo 150 caracteres";
    if (!form.description.trim()) newErrors.description = "Campo obrigatório";
    else if (form.description.trim().length > 3000)
      newErrors.description = "Use no máximo 3.000 caracteres";
    if (!form.responsible.trim()) newErrors.responsible = "Campo obrigatório";
    else if (form.responsible.length > 2000) newErrors.responsible = "Selecione menos responsáveis";
    if (!form.date) newErrors.date = "Campo obrigatório";
    if (!form.importance) newErrors.importance = "Campo obrigatório";
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      newErrors.email = "E-mail inválido";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateEdit = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!editForm.title.trim()) newErrors.title = "Campo obrigatório";
    else if (editForm.title.trim().length > 150) newErrors.title = "Use no máximo 150 caracteres";
    if (!editForm.description.trim()) newErrors.description = "Campo obrigatório";
    else if (editForm.description.trim().length > 3000)
      newErrors.description = "Use no máximo 3.000 caracteres";
    if (!editForm.responsible.trim()) newErrors.responsible = "Campo obrigatório";
    else if (editForm.responsible.length > 2000)
      newErrors.responsible = "Selecione menos responsáveis";
    if (!editForm.date) newErrors.date = "Campo obrigatório";
    if (!editForm.importance) newErrors.importance = "Campo obrigatório";
    if (editForm.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editForm.email.trim()))
      newErrors.email = "E-mail inválido";
    setEditErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleEditChange = useCallback(
    (field: keyof typeof editForm, value: string) => {
      setEditForm((prev) => ({ ...prev, [field]: value }));
      if (editErrors[field]) {
        setEditErrors((prev) => {
          const next = { ...prev };
          delete next[field];
          return next;
        });
      }
    },
    [editErrors],
  );

  const startEdit = (activity: Activity) => {
    setEditingId(activity.id);
    setEditErrors({});
    setEditForm({
      title: activity.titulo,
      description: activity.descricao,
      email: activity.email ?? "",
      date: activity.data,
      importance: activity.importancia,
      responsible: activityResponsibles(activity).join(", "),
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditErrors({});
  };

  const saveEdit = async (id: string | number) => {
    if (!validateEdit()) return;
    setUpdatingId(id);

    const email = editForm.email.trim();
    const updatedActivity = {
      titulo: editForm.title.trim(),
      descricao: editForm.description.trim(),
      responsavel: editForm.responsible.trim(),
      email: email || null,
      data: editForm.date,
      importancia: editForm.importance as Importance,
      responsaveis: selectedEditNames,
    };

    try {
      await updateActivity(id, updatedActivity);
      setActivities((prev) =>
        prev
          .map((activity) => (activity.id === id ? { ...activity, ...updatedActivity } : activity))
          .sort((a, b) => a.data.localeCompare(b.data)),
      );
      setEditingId(null);
      setEditErrors({});
      toast.success("Atividade atualizada");
    } catch {
      toast.error("Erro ao editar atividade", {
        description: "Execute o SQL de atualização informado para liberar esta ação.",
      });
    }

    setUpdatingId(null);
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSaving(true);

    const email = form.email.trim();
    const payload = {
      titulo: form.title.trim(),
      descricao: form.description.trim(),
      responsavel: form.responsible.trim(),
      data: form.date,
      importancia: form.importance as Importance,
      responsaveis: selectedNames,
      ...(email ? { email } : {}),
    };

    const { error } = await supabase.from("atividades").insert(payload);

    if (error) {
      setSaving(false);
      toast.error("Erro ao salvar atividade", {
        description:
          error.message.includes("email") || error.message.includes("column")
            ? "A coluna de e-mail ainda não existe na tabela atividades."
            : "Verifique as permissões da tabela no Supabase.",
      });
      return;
    }

    toast.success("Atividade salva com sucesso!");

    if (email) {
      try {
        const result = await sendActivityEmail({
          data: {
            email,
            titulo: payload.titulo,
            descricao: payload.descricao,
            responsavel: payload.responsavel,
            data: payload.data,
            importancia: payload.importancia,
          },
        });
        if (result.sent) {
          toast.success(`Atividade enviada para ${email}`);
        } else if (result.reason === "missing_key") {
          toast.info("Envio de e-mail ainda não configurado", {
            description: "A atividade foi salva, mas o e-mail não foi enviado.",
          });
        } else {
          toast.error("Não foi possível enviar o e-mail");
        }
      } catch {
        toast.error("Não foi possível enviar o e-mail");
      }
    }

    setForm({
      title: "",
      description: "",
      responsible: "",
      email: "",
      date: "",
      importance: "",
    });
    setSaving(false);
    loadActivities();
  };

  const handleDelete = async (id: string | number) => {
    setDeletingId(id);
    try {
      await deleteActivity(id);
      setActivities((prev) => prev.filter((a) => a.id !== id));
      toast.success("Atividade excluída");
    } catch {
      toast.error("Erro ao excluir atividade", {
        description: "Verifique as permissões de exclusão da tabela no Supabase.",
      });
    }
    setDeletingId(null);
  };

  const handleResponsibleComplete = async (activity: Activity, responsible: string) => {
    const wasDone = activity.concluidos?.includes(responsible) ?? false;
    setCompletingId(activity.id);
    try {
      const updated = await toggleActivityForResponsible(activity, responsible);
      setActivities((prev) =>
        updated.concluida
          ? prev.filter((item) => item.id !== activity.id)
          : prev.map((item) => (item.id === activity.id ? updated : item)),
      );
      toast.success(
        wasDone
          ? `Conclusão de ${responsible} desfeita`
          : updated.concluida
            ? "Todos concluíram a atividade"
            : `${responsible} foi marcado como concluído`,
      );
    } catch {
      toast.error("Erro ao registrar a conclusão", {
        description: "Execute o novo SQL de discentes e progresso informado.",
      });
    }
    setCompletingId(null);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F3F4F6]">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">Sistema de Lembretes</h1>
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
                  maxLength={150}
                  value={form.title}
                  onChange={(e) => handleChange("title", e.target.value)}
                  placeholder="Digite o título da atividade"
                  className={cn(
                    "mt-1.5 min-h-[44px]",
                    errors.title && "border-red-500 focus-visible:ring-red-500",
                  )}
                />
                {errors.title && <p className="mt-1 text-xs text-red-500">{errors.title}</p>}
              </div>

              <div>
                <Label htmlFor="description" className="text-sm font-medium text-gray-700">
                  Descrição
                </Label>
                <Textarea
                  id="description"
                  maxLength={3000}
                  value={form.description}
                  onChange={(e) => handleChange("description", e.target.value)}
                  placeholder="Descreva os detalhes da atividade"
                  rows={3}
                  className={cn(
                    "mt-1.5 min-h-[44px] resize-none",
                    errors.description && "border-red-500 focus-visible:ring-red-500",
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
                  <div className="mt-1.5">
                    <StudentPicker
                      students={students}
                      selected={selectedNames}
                      onChange={(names) => handleChange("responsible", names.join(", "))}
                      onStudentAdded={(student) =>
                        setStudents((current) =>
                          [...current, student].sort((a, b) => a.nome.localeCompare(b.nome)),
                        )
                      }
                      hasError={Boolean(errors.responsible)}
                    />
                  </div>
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
                      errors.date && "border-red-500 focus-visible:ring-red-500",
                    )}
                  />
                  {errors.date && <p className="mt-1 text-xs text-red-500">{errors.date}</p>}
                </div>
              </div>

              <div>
                <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                  E-mail do responsável{" "}
                  <span className="font-normal text-gray-400">(opcional)</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  placeholder="nome@exemplo.com"
                  className={cn(
                    "mt-1.5 min-h-[44px]",
                    errors.email && "border-red-500 focus-visible:ring-red-500",
                  )}
                />
                {errors.email ? (
                  <p className="mt-1 text-xs text-red-500">{errors.email}</p>
                ) : (
                  <p className="mt-1 text-xs text-gray-500">
                    Se preenchido, a atividade é enviada por e-mail ao ser salva.
                  </p>
                )}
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
                      errors.importance && "border-red-500 focus:ring-red-500",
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

        {/* Divisória entre Cadastro e Painel */}
        <div className="mx-auto mt-12 max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="h-px bg-gray-200" />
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
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                const activityDate = new Date(activity.data + "T00:00:00");
                const overdue = !activity.concluida && activityDate.getTime() < today.getTime();
                const config = importanceConfig[activity.importancia] ?? importanceConfig.Baixa;
                const isEditing = editingId === activity.id;
                return (
                  <div
                    key={activity.id}
                    className={cn(
                      "relative flex flex-col rounded-xl bg-[#FFEA79] p-5 pb-14 shadow-sm transition-transform hover:scale-[1.02]",
                      (urgent || overdue) && "animate-pulse-border border-2 border-red-500",
                    )}
                  >
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          type="button"
                          disabled={deletingId === activity.id}
                          aria-label="Excluir atividade"
                          title="Excluir atividade"
                          size="icon"
                          variant="ghost"
                          className="absolute right-2 top-2 h-9 w-9 text-[#1a1a1a] hover:bg-black/10"
                        >
                          {deletingId === activity.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="max-w-sm">
                        <AlertDialogHeader>
                          <AlertDialogTitle>Tem certeza?</AlertDialogTitle>
                          <AlertDialogDescription>
                            A atividade “{activity.titulo}” será excluída permanentemente.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(activity.id)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Excluir
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>

                    {isEditing ? (
                      <div className="space-y-3 pr-10">
                        <div>
                          <Label
                            htmlFor={`edit-title-${activity.id}`}
                            className="text-xs font-semibold text-[#1a1a1a]"
                          >
                            Atividade
                          </Label>
                          <Input
                            id={`edit-title-${activity.id}`}
                            maxLength={150}
                            value={editForm.title}
                            onChange={(e) => handleEditChange("title", e.target.value)}
                            className={cn(
                              "mt-1 min-h-[44px] bg-white/80",
                              editErrors.title && "border-red-500 focus-visible:ring-red-500",
                            )}
                          />
                          {editErrors.title && (
                            <p className="mt-1 text-xs text-red-600">{editErrors.title}</p>
                          )}
                        </div>

                        <div>
                          <Label
                            htmlFor={`edit-description-${activity.id}`}
                            className="text-xs font-semibold text-[#1a1a1a]"
                          >
                            Descrição
                          </Label>
                          <Textarea
                            id={`edit-description-${activity.id}`}
                            maxLength={3000}
                            value={editForm.description}
                            onChange={(e) => handleEditChange("description", e.target.value)}
                            rows={3}
                            className={cn(
                              "mt-1 min-h-[44px] resize-none bg-white/80",
                              editErrors.description && "border-red-500 focus-visible:ring-red-500",
                            )}
                          />
                          {editErrors.description && (
                            <p className="mt-1 text-xs text-red-600">{editErrors.description}</p>
                          )}
                        </div>

                        <div>
                          <Label
                            htmlFor={`edit-responsible-${activity.id}`}
                            className="text-xs font-semibold text-[#1a1a1a]"
                          >
                            Responsável
                          </Label>
                          <div className="mt-1">
                            <StudentPicker
                              students={students}
                              selected={selectedEditNames}
                              onChange={(names) =>
                                handleEditChange("responsible", names.join(", "))
                              }
                              onStudentAdded={(student) =>
                                setStudents((current) =>
                                  [...current, student].sort((a, b) =>
                                    a.nome.localeCompare(b.nome),
                                  ),
                                )
                              }
                              hasError={Boolean(editErrors.responsible)}
                            />
                          </div>
                          {editErrors.responsible && (
                            <p className="mt-1 text-xs text-red-600">{editErrors.responsible}</p>
                          )}
                        </div>

                        <div>
                          <Label
                            htmlFor={`edit-email-${activity.id}`}
                            className="text-xs font-semibold text-[#1a1a1a]"
                          >
                            E-mail
                          </Label>
                          <Input
                            id={`edit-email-${activity.id}`}
                            type="email"
                            value={editForm.email}
                            onChange={(e) => handleEditChange("email", e.target.value)}
                            className={cn(
                              "mt-1 min-h-[44px] bg-white/80",
                              editErrors.email && "border-red-500 focus-visible:ring-red-500",
                            )}
                          />
                          {editErrors.email && (
                            <p className="mt-1 text-xs text-red-600">{editErrors.email}</p>
                          )}
                        </div>

                        <div>
                          <Label
                            htmlFor={`edit-date-${activity.id}`}
                            className="text-xs font-semibold text-[#1a1a1a]"
                          >
                            Data
                          </Label>
                          <Input
                            id={`edit-date-${activity.id}`}
                            type="date"
                            value={editForm.date}
                            onChange={(e) => handleEditChange("date", e.target.value)}
                            className={cn(
                              "mt-1 min-h-[44px] bg-white/80",
                              editErrors.date && "border-red-500 focus-visible:ring-red-500",
                            )}
                          />
                          {editErrors.date && (
                            <p className="mt-1 text-xs text-red-600">{editErrors.date}</p>
                          )}
                        </div>

                        <div>
                          <Label
                            htmlFor={`edit-importance-${activity.id}`}
                            className="text-xs font-semibold text-[#1a1a1a]"
                          >
                            Importância
                          </Label>
                          <Select
                            value={editForm.importance}
                            onValueChange={(value) =>
                              handleEditChange("importance", value as Importance)
                            }
                          >
                            <SelectTrigger
                              id={`edit-importance-${activity.id}`}
                              className={cn(
                                "mt-1 min-h-[44px] bg-white/80",
                                editErrors.importance && "border-red-500 focus:ring-red-500",
                              )}
                            >
                              <SelectValue placeholder="Selecione" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Baixa">Baixa</SelectItem>
                              <SelectItem value="Média">Média</SelectItem>
                              <SelectItem value="Alta">Alta</SelectItem>
                              <SelectItem value="Urgente">Urgente</SelectItem>
                            </SelectContent>
                          </Select>
                          {editErrors.importance && (
                            <p className="mt-1 text-xs text-red-600">{editErrors.importance}</p>
                          )}
                        </div>

                        <div className="flex gap-2 pt-1">
                          <Button
                            type="button"
                            onClick={() => saveEdit(activity.id)}
                            disabled={updatingId === activity.id}
                            size="sm"
                            className="bg-[#1A56DB] text-white hover:bg-[#1A56DB]/90"
                          >
                            {updatingId === activity.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Save className="h-4 w-4" />
                            )}
                            Salvar
                          </Button>
                          <Button
                            type="button"
                            onClick={cancelEdit}
                            disabled={updatingId === activity.id}
                            size="sm"
                            variant="outline"
                            className="bg-white/80"
                          >
                            <X className="h-4 w-4" />
                            Cancelar
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <h3 className="min-w-0 break-words pr-10 text-base font-bold text-[#1a1a1a] leading-snug [overflow-wrap:anywhere]">
                          {activity.titulo}
                        </h3>
                        <p className="min-w-0 whitespace-pre-wrap break-words mt-2 text-sm text-[#1a1a1a] leading-relaxed [overflow-wrap:anywhere]">
                          {activity.descricao}
                        </p>

                        <div className="mt-4 flex items-center gap-2">
                          <span
                            className={cn(
                              "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
                              config.bg,
                              config.text,
                            )}
                          >
                            {activity.importancia}
                          </span>
                        </div>

                        <div className="mt-3 space-y-1 text-xs text-[#1a1a1a]">
                          <p className="break-words [overflow-wrap:anywhere]">
                            <span className="font-medium text-[#1a1a1a]">• Responsável:</span>{" "}
                            {activity.responsavel}
                          </p>
                          <p>
                            <span className="font-medium text-[#1a1a1a]">• Data:</span>{" "}
                            {formatDateBR(activity.data)}
                          </p>
                        </div>
                      </>
                    )}

                    {!isEditing && (
                      <Button
                        type="button"
                        onClick={() => startEdit(activity)}
                        aria-label="Editar atividade"
                        title="Editar atividade"
                        size="icon"
                        variant="ghost"
                        className="absolute bottom-3 left-3 h-9 w-9 text-[#1a1a1a] hover:bg-black/10"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                    )}

                    {overdue && !isEditing && (
                      <span
                        className={cn(
                          "absolute bottom-3 flex h-10 items-center truncate text-sm font-bold text-red-700",
                          activityResponsibles(activity).length > 1
                            ? "right-24 max-w-[calc(100%-9.5rem)]"
                            : "right-14 max-w-[calc(100%-7rem)]",
                        )}
                      >
                        bolsas vão rolar
                      </span>
                    )}

                    {!isEditing && activityResponsibles(activity).length > 1 && (
                      <div
                        className="absolute bottom-3 right-14"
                        title={`${activityProgress(activity)}% concluído`}
                      >
                        <CircularProgress value={activityProgress(activity)} compact />
                      </div>
                    )}

                    {!isEditing && (
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            type="button"
                            disabled={completingId === activity.id}
                            aria-label="Registrar conclusão"
                            title="Registrar conclusão"
                            size="icon"
                            className="absolute bottom-3 right-3 bg-[#22C55E] text-white hover:bg-[#22C55E]/90"
                          >
                            {completingId === activity.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Check className="h-5 w-5" />
                            )}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent align="end" side="top" className="w-72 p-3">
                          <div className="mb-3 flex items-center gap-3">
                            <CircularProgress value={activityProgress(activity)} />
                            <div>
                              <p className="text-sm font-semibold text-gray-900">Quem concluiu?</p>
                              <p className="text-xs text-gray-500">
                                Clique novamente para desfazer.
                              </p>
                            </div>
                          </div>
                          <div className="max-h-56 space-y-1 overflow-y-auto">
                            {activityResponsibles(activity).map((name) => {
                              const done = activity.concluidos?.includes(name) ?? false;
                              return (
                                <Button
                                  key={name}
                                  type="button"
                                  disabled={completingId === activity.id}
                                  onClick={() => handleResponsibleComplete(activity, name)}
                                  variant="ghost"
                                  className="flex min-h-10 w-full justify-start gap-3 px-2 text-left text-sm hover:bg-gray-100"
                                >
                                  <span
                                    className={cn(
                                      "grid h-4 w-4 shrink-0 place-items-center rounded-sm border border-gray-500",
                                      done && "bg-gray-700 text-white",
                                    )}
                                  >
                                    {done && <Check className="h-3.5 w-3.5" />}
                                  </span>
                                  <span
                                    className={cn("min-w-0 break-words", done && "line-through")}
                                  >
                                    {name}
                                  </span>
                                  {done && <UserCheck className="ml-auto h-4 w-4 text-[#22C55E]" />}
                                </Button>
                              );
                            })}
                          </div>
                        </PopoverContent>
                      </Popover>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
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
