import { useState } from "react";
import { useFinancas, MetaComProgresso } from "@/contexts/FinancasContext";
import { Meta } from "@/types/finance";
import { CartaoMeta } from "./CartaoMeta";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Target } from "lucide-react";

type TipoMeta = "limite_categoria" | "economia";

interface FormState {
  nome: string;
  tipo: TipoMeta;
  categoryId: string;
  valorAlvo: string;
}

const formPadrao: FormState = {
  nome: "",
  tipo: "limite_categoria",
  categoryId: "",
  valorAlvo: "",
};

export function PainelMetas() {
  const { metas, categorias, addMeta, updateMeta, deleteMeta } = useFinancas();
  const [dialogAberto, setDialogAberto] = useState(false);
  const [editando, setEditando] = useState<MetaComProgresso | null>(null);
  const [confirmarExclusao, setConfirmarExclusao] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(formPadrao);

  const abrirNova = () => {
    setEditando(null);
    setForm(formPadrao);
    setDialogAberto(true);
  };

  const abrirEdicao = (meta: MetaComProgresso) => {
    setEditando(meta);
    setForm({
      nome: meta.nome,
      tipo: meta.tipo,
      categoryId: meta.categoryId ?? "",
      valorAlvo: String(meta.valorAlvo),
    });
    setDialogAberto(true);
  };

  const salvar = () => {
    const valorAlvo = parseFloat(form.valorAlvo);
    if (!form.nome.trim() || isNaN(valorAlvo) || valorAlvo <= 0) return;
    if (form.tipo === "limite_categoria" && !form.categoryId) return;

    const payload: Omit<Meta, "id"> = {
      nome: form.nome.trim(),
      tipo: form.tipo,
      valorAlvo,
      ...(form.tipo === "limite_categoria" ? { categoryId: form.categoryId } : {}),
    };

    if (editando) {
      updateMeta({ ...payload, id: editando.id });
    } else {
      addMeta(payload);
    }
    setDialogAberto(false);
  };

  const formularioValido =
    form.nome.trim() &&
    parseFloat(form.valorAlvo) > 0 &&
    (form.tipo === "economia" || form.categoryId);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Metas financeiras</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Defina limites de gastos por categoria ou metas de economia mensal
          </p>
        </div>
        <Button onClick={abrirNova} size="sm">
          <Plus className="w-4 h-4 mr-1" />
          Nova meta
        </Button>
      </div>

      {metas.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-14 h-14 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center mb-4">
            <Target className="w-7 h-7 text-gray-400" />
          </div>
          <p className="font-medium text-gray-700 dark:text-gray-300">Nenhuma meta criada</p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Crie limites de gasto por categoria ou metas de economia
          </p>
          <Button onClick={abrirNova} className="mt-4" variant="outline">
            <Plus className="w-4 h-4 mr-2" />
            Criar primeira meta
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {metas.map((meta) => (
            <CartaoMeta
              key={meta.id}
              meta={meta}
              onEditar={abrirEdicao}
              onExcluir={(id) => setConfirmarExclusao(id)}
            />
          ))}
        </div>
      )}

      {/* Dialog criar / editar */}
      <Dialog open={dialogAberto} onOpenChange={setDialogAberto}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{editando ? "Editar meta" : "Nova meta"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-1">
              <Label>Tipo</Label>
              <Select
                value={form.tipo}
                onValueChange={(v) =>
                  setForm((f) => ({ ...f, tipo: v as TipoMeta, categoryId: "" }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="limite_categoria">Limite por categoria</SelectItem>
                  <SelectItem value="economia">Meta de economia</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label>Nome da meta</Label>
              <Input
                value={form.nome}
                onChange={(e) => setForm((f) => ({ ...f, nome: e.target.value }))}
                placeholder={
                  form.tipo === "limite_categoria"
                    ? "Ex: Limite de alimentação"
                    : "Ex: Economizar para viagem"
                }
              />
            </div>

            {form.tipo === "limite_categoria" && (
              <div className="space-y-1">
                <Label>Categoria</Label>
                <Select
                  value={form.categoryId}
                  onValueChange={(v) => setForm((f) => ({ ...f, categoryId: v }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a categoria" />
                  </SelectTrigger>
                  <SelectContent>
                    {categorias.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-1">
              <Label>
                {form.tipo === "limite_categoria"
                  ? "Limite mensal (R$)"
                  : "Meta de economia (R$)"}
              </Label>
              <Input
                type="number"
                min="0.01"
                step="0.01"
                value={form.valorAlvo}
                onChange={(e) => setForm((f) => ({ ...f, valorAlvo: e.target.value }))}
                placeholder="0,00"
              />
            </div>

            <div className="flex gap-2 pt-1">
              <Button onClick={salvar} disabled={!formularioValido} className="flex-1">
                {editando ? "Salvar" : "Criar"}
              </Button>
              <Button variant="outline" onClick={() => setDialogAberto(false)}>
                Cancelar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Confirmação de exclusão */}
      <AlertDialog
        open={!!confirmarExclusao}
        onOpenChange={(open) => !open && setConfirmarExclusao(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir meta?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta meta será removida permanentemente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-500 hover:bg-red-600"
              onClick={() => {
                if (confirmarExclusao) deleteMeta(confirmarExclusao);
                setConfirmarExclusao(null);
              }}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
