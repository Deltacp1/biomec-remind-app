import { useState } from "react";
import { Check, ChevronsUpDown, Plus, Users, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { addStudent, type Student } from "@/lib/activities";

interface StudentPickerProps {
  students: Student[];
  selected: string[];
  onChange: (names: string[]) => void;
  onStudentAdded: (student: Student) => void;
  hasError?: boolean;
}

export function StudentPicker({ students, selected, onChange, onStudentAdded, hasError }: StudentPickerProps) {
  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [saving, setSaving] = useState(false);

  const toggle = (name: string) => {
    onChange(selected.includes(name) ? selected.filter((item) => item !== name) : [...selected, name]);
  };

  const saveStudent = async () => {
    const cleanName = newName.trim().replace(/\s+/g, " ");
    if (cleanName.length < 2 || cleanName.length > 100) {
      toast.error("Digite um nome entre 2 e 100 caracteres");
      return;
    }
    if (students.some((student) => student.nome.toLocaleLowerCase("pt-BR") === cleanName.toLocaleLowerCase("pt-BR"))) {
      toast.info("Esse discente já está cadastrado");
      return;
    }
    setSaving(true);
    try {
      const student = await addStudent(cleanName);
      onStudentAdded(student);
      onChange([...selected, student.nome]);
      setNewName("");
      setAdding(false);
      toast.success("Discente adicionado");
    } catch {
      toast.error("Não foi possível adicionar o discente", { description: "Execute primeiro o SQL dos discentes." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            aria-expanded={open}
            className={cn("min-h-[44px] w-full justify-between bg-white font-normal", hasError && "border-red-500")}
          >
            <span className="min-w-0 truncate">
              {selected.length ? `${selected.length} responsável${selected.length > 1 ? "is" : ""}` : "Selecione os responsáveis"}
            </span>
            <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-[min(22rem,calc(100vw-5rem))] p-2">
          <button
            type="button"
            onClick={() => onChange(students.map((student) => student.nome))}
            className="flex min-h-10 w-full items-center gap-3 rounded-md px-2 text-left text-sm hover:bg-gray-100"
          >
            <Users className="h-4 w-4" />
            Todos
            {students.length > 0 && selected.length === students.length && <Check className="ml-auto h-4 w-4" />}
          </button>
          <div className="my-1 h-px bg-gray-200" />
          <div className="max-h-52 overflow-y-auto">
            {students.length === 0 ? (
              <p className="px-2 py-3 text-sm text-gray-500">Nenhum discente cadastrado.</p>
            ) : students.map((student) => (
              <label key={student.id} className="flex min-h-10 cursor-pointer items-center gap-3 rounded-md px-2 text-sm hover:bg-gray-100">
                <Checkbox checked={selected.includes(student.nome)} onCheckedChange={() => toggle(student.nome)} />
                <span className="min-w-0 break-words">{student.nome}</span>
              </label>
            ))}
          </div>
          <div className="my-1 h-px bg-gray-200" />
          {adding ? (
            <div className="flex gap-2 p-1">
              <Input value={newName} minLength={2} maxLength={100} onChange={(event) => setNewName(event.target.value)} placeholder="Nome do discente" className="min-h-10" />
              <Button type="button" size="icon" onClick={saveStudent} disabled={saving} aria-label="Salvar discente">
                <Check className="h-4 w-4" />
              </Button>
              <Button type="button" size="icon" variant="ghost" onClick={() => setAdding(false)} aria-label="Cancelar">
                <X className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <Button type="button" variant="ghost" className="w-full justify-start" onClick={() => setAdding(true)}>
              <Plus className="h-4 w-4" /> Adicionar pessoa
            </Button>
          )}
        </PopoverContent>
      </Popover>
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selected.map((name) => (
            <span key={name} className="inline-flex max-w-full items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-700">
              <span className="truncate">{name}</span>
              <button type="button" onClick={() => toggle(name)} aria-label={`Remover ${name}`} className="shrink-0"><X className="h-3 w-3" /></button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}