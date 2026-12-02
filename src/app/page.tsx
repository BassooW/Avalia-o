"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  CircleAlert,
  Laptop,
  LoaderCircle,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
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
  ApiError,
  createNotebook,
  deleteNotebook,
  listNotebooks,
  updateNotebook,
  type Notebook,
} from "@/lib/notebooks";

export default function Home() {
  const [notebooks, setNotebooks] = useState<Notebook[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingNotebook, setEditingNotebook] = useState<Notebook | null>(null);
  const [deletingNotebook, setDeletingNotebook] = useState<Notebook | null>(null);
  const [marca, setMarca] = useState("");
  const [modelo, setModelo] = useState("");

  const load = useCallback(async () => {
    setIsLoading(true);
    setLoadError("");
    try {
      setNotebooks(await listNotebooks());
    } catch (error) {
      setLoadError(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    void listNotebooks()
      .then((items) => {
        if (active) setNotebooks(items);
      })
      .catch((error: unknown) => {
        if (active) setLoadError(getErrorMessage(error));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredNotebooks = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("pt-BR");
    if (!query) return notebooks;

    return notebooks.filter((notebook) =>
      [notebook.id, notebook.marca, notebook.modelo]
        .join(" ")
        .toLocaleLowerCase("pt-BR")
        .includes(query),
    );
  }, [notebooks, search]);

  function openCreateDialog() {
    setEditingNotebook(null);
    setMarca("");
    setModelo("");
    setDialogOpen(true);
  }

  function openEditDialog(notebook: Notebook) {
    setEditingNotebook(notebook);
    setMarca(notebook.marca);
    setModelo(notebook.modelo);
    setDialogOpen(true);
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = { marca: marca.trim(), modelo: modelo.trim() };
    if (!values.marca || !values.modelo) return;

    setIsSaving(true);
    setLoadError("");
    setFeedback("");
    try {
      if (editingNotebook) {
        const updated = await updateNotebook(editingNotebook.id, values);
        setNotebooks((current) =>
          current.map((item) => (item.id === updated.id ? updated : item)),
        );
        setFeedback("Notebook atualizado com sucesso.");
      } else {
        const created = await createNotebook(values);
        setNotebooks((current) => [created, ...current]);
        setFeedback("Notebook adicionado ao inventário.");
      }
      setDialogOpen(false);
    } catch (error) {
      setLoadError(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (!deletingNotebook) return;

    setIsSaving(true);
    setLoadError("");
    setFeedback("");
    try {
      await deleteNotebook(deletingNotebook.id);
      setNotebooks((current) =>
        current.filter((item) => item.id !== deletingNotebook.id),
      );
      setFeedback(`${deletingNotebook.marca} ${deletingNotebook.modelo} foi removido.`);
      setDeletingNotebook(null);
    } catch (error) {
      setLoadError(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className="min-h-screen">
      <header className="border-b border-slate-200/80 bg-white/80">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-3" aria-label="Noto, início">
            <span className="brand-mark">
              <Laptop aria-hidden="true" size={21} strokeWidth={2.2} />
            </span>
            <span className="text-[19px] font-semibold tracking-[-0.06em] text-slate-900">
              noto<span className="text-emerald-600">.</span>
            </span>
          </Link>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span className="hidden sm:inline">Seu espaço de trabalho</span>
            <span className="flex size-8 items-center justify-center rounded-full bg-emerald-50 text-xs font-semibold text-emerald-800">
              N
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 pb-16 pt-9 sm:px-8 sm:pt-12">
        <div className="mb-7 flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <span>Workspace</span>
          <span aria-hidden="true" className="text-slate-300">/</span>
          <span className="font-medium text-slate-800">Inventário</span>
        </div>

        <section className="hero-panel relative mb-10 overflow-hidden rounded-[28px] px-6 py-8 text-white sm:px-10 sm:py-10">
          <div className="hero-glow" aria-hidden="true" />
          <div className="relative z-10 flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
            <div className="max-w-xl">
              <Badge className="mb-5 border-white/15 bg-white/10 text-emerald-100 hover:bg-white/10">
                <Sparkles aria-hidden="true" />
                INVENTÁRIO SIMPLES, VIDA LEVE
              </Badge>
              <h1 className="text-3xl font-semibold tracking-[-0.05em] sm:text-[42px] sm:leading-[1.08]">
                Tudo sobre seus
                <br className="hidden sm:block" /> notebooks, em um só lugar.
              </h1>
              <p className="mt-4 max-w-md text-sm leading-6 text-slate-300 sm:text-base">
                Organize seus equipamentos e mantenha seu inventário sempre em dia.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-5 rounded-2xl border border-white/10 bg-white/[0.07] px-5 py-4 backdrop-blur-sm">
              <span className="flex size-11 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300">
                <Laptop aria-hidden="true" size={22} />
              </span>
              <div>
                <p className="text-xs font-medium text-slate-300">Equipamentos</p>
                <p className="mt-0.5 text-2xl font-semibold tracking-tight">
                  {isLoading ? "—" : notebooks.length}
                </p>
              </div>
              <ArrowUpRight aria-hidden="true" className="ml-1 text-slate-500" size={18} />
            </div>
          </div>
          <div className="hero-decoration" aria-hidden="true" />
        </section>

        <section aria-labelledby="inventory-title">
          <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="mb-1.5 flex items-center gap-2">
                <h2
                  id="inventory-title"
                  className="text-xl font-semibold tracking-[-0.04em] text-slate-900"
                >
                  Seus notebooks
                </h2>
                <Badge variant="secondary" className="rounded-full px-2.5 text-xs">
                  {notebooks.length}
                </Badge>
              </div>
              <p className="text-sm text-slate-500">
                Consulte, edite ou adicione equipamentos ao seu inventário.
              </p>
            </div>
            <Button
              onClick={openCreateDialog}
              className="h-10 rounded-xl bg-emerald-700 px-4 text-white shadow-sm hover:bg-emerald-800"
            >
              <Plus aria-hidden="true" />
              Adicionar notebook
            </Button>
          </div>

          <div className="mb-6 flex flex-col gap-3 border-y border-slate-200/80 py-4 sm:flex-row sm:items-center sm:justify-between">
            <label className="relative block w-full sm:max-w-xs">
              <Search
                aria-hidden="true"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={17}
              />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar marca ou modelo..."
                aria-label="Buscar notebooks"
                className="h-10 rounded-xl border-slate-200 bg-white pl-9 shadow-none placeholder:text-slate-400 focus-visible:border-emerald-600 focus-visible:ring-emerald-600/15"
              />
            </label>
            <p className="text-xs text-slate-500">
              Mostrando{" "}
              <span className="font-medium text-slate-700">
                {filteredNotebooks.length}
              </span>{" "}
              de {notebooks.length} equipamentos
            </p>
          </div>

          {loadError && (
            <div
              className="mb-5 flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-4 text-sm text-rose-900 sm:flex-row sm:items-center sm:justify-between"
              role="alert"
            >
              <div className="flex items-start gap-3">
                <CircleAlert aria-hidden="true" className="mt-0.5 shrink-0" size={18} />
                <p>{loadError}</p>
              </div>
              <Button
                onClick={() => void load()}
                variant="outline"
                size="sm"
                className="shrink-0 rounded-lg border-rose-200 bg-white text-rose-900 hover:bg-rose-100"
              >
                Tentar novamente
              </Button>
            </div>
          )}

          {feedback && !loadError && (
            <div
              className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
              role="status"
            >
              <span className="flex items-center gap-2">
                <Check aria-hidden="true" size={17} />
                {feedback}
              </span>
              <button
                type="button"
                onClick={() => setFeedback("")}
                aria-label="Fechar mensagem"
                className="rounded p-1 hover:bg-emerald-100"
              >
                <X aria-hidden="true" size={16} />
              </button>
            </div>
          )}

          {isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {[0, 1, 2].map((item) => (
                <Card key={item} className="animate-pulse rounded-2xl border-slate-200 py-5 shadow-none">
                  <CardContent className="flex gap-4">
                    <div className="size-14 rounded-2xl bg-slate-100" />
                    <div className="flex-1 space-y-3 pt-1">
                      <div className="h-3 w-1/3 rounded bg-slate-100" />
                      <div className="h-4 w-2/3 rounded bg-slate-100" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredNotebooks.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredNotebooks.map((notebook) => (
                <Card
                  key={notebook.id}
                  className="notebook-card rounded-2xl border-slate-200/80 bg-white py-0 shadow-[0_2px_8px_rgba(15,23,42,0.025)]"
                >
                  <CardHeader className="flex grid-cols-[auto_1fr_auto] items-start gap-4 px-5 pb-4 pt-5">
                    <div className="laptop-tile flex size-14 items-center justify-center rounded-2xl text-emerald-800">
                      <Laptop aria-hidden="true" size={25} strokeWidth={1.7} />
                    </div>
                    <div className="min-w-0 pt-0.5">
                      <p className="mb-1 text-xs font-medium uppercase tracking-[0.12em] text-slate-400">
                        {notebook.marca}
                      </p>
                      <CardTitle className="truncate text-base font-semibold tracking-[-0.025em] text-slate-900">
                        {notebook.modelo}
                      </CardTitle>
                    </div>
                    <Badge
                      variant="outline"
                      className="rounded-lg border-slate-200 bg-slate-50 text-[11px] font-medium text-slate-500"
                    >
                      #{notebook.id}
                    </Badge>
                  </CardHeader>
                  <CardContent className="px-5 pb-4">
                    <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1.5">
                        <span className="size-1.5 rounded-full bg-emerald-500" />
                        No inventário
                      </span>
                      <span>ID do registro</span>
                    </div>
                  </CardContent>
                  <CardFooter className="justify-end gap-1 border-t border-slate-100 bg-transparent px-4 py-3">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEditDialog(notebook)}
                      className="rounded-lg text-slate-500 hover:text-slate-900"
                    >
                      <Pencil aria-hidden="true" />
                      Editar
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeletingNotebook(notebook)}
                      className="rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-700"
                      aria-label={`Excluir ${notebook.marca} ${notebook.modelo}`}
                    >
                      <Trash2 aria-hidden="true" />
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="rounded-2xl border-dashed border-slate-300 bg-white/70 py-0 shadow-none">
              <CardContent className="flex flex-col items-center px-6 py-14 text-center">
                <span className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                  {search ? <Search aria-hidden="true" size={23} /> : <Laptop aria-hidden="true" size={24} />}
                </span>
                <h3 className="font-semibold tracking-tight text-slate-900">
                  {search ? "Nenhum notebook encontrado" : "Seu inventário está vazio"}
                </h3>
                <p className="mt-1.5 max-w-sm text-sm leading-6 text-slate-500">
                  {search
                    ? "Experimente buscar por outro termo ou confira a marca e o modelo."
                    : "Adicione seu primeiro equipamento para começar a organizar seu inventário."}
                </p>
                {!search && (
                  <Button
                    onClick={openCreateDialog}
                    variant="outline"
                    className="mt-5 rounded-xl border-emerald-200 text-emerald-800 hover:bg-emerald-50"
                  >
                    <Plus aria-hidden="true" />
                    Adicionar notebook
                  </Button>
                )}
              </CardContent>
            </Card>
          )}
        </section>

        <footer className="mt-14 flex flex-col justify-between gap-2 border-t border-slate-200/80 pt-5 text-xs text-slate-400 sm:flex-row sm:items-center">
          <span>noto. · Inventário de notebooks</span>
          <span>Seus dados são sincronizados com MockAPI.</span>
        </footer>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="rounded-2xl border-slate-200 p-0 sm:max-w-md">
          <form onSubmit={handleSave}>
            <DialogHeader className="px-6 pb-1 pt-6">
              <DialogTitle className="text-lg font-semibold tracking-tight">
                {editingNotebook ? "Editar notebook" : "Adicionar notebook"}
              </DialogTitle>
              <DialogDescription>
                Informe a marca e o modelo do equipamento.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 px-6 py-4">
              <label className="block space-y-1.5 text-sm font-medium text-slate-700">
                Marca
                <Input
                  autoFocus
                  required
                  maxLength={80}
                  value={marca}
                  onChange={(event) => setMarca(event.target.value)}
                  placeholder="Ex.: Lenovo"
                  className="h-10 rounded-xl border-slate-200"
                />
              </label>
              <label className="block space-y-1.5 text-sm font-medium text-slate-700">
                Modelo
                <Input
                  required
                  maxLength={120}
                  value={modelo}
                  onChange={(event) => setModelo(event.target.value)}
                  placeholder="Ex.: ThinkPad X1 Carbon"
                  className="h-10 rounded-xl border-slate-200"
                />
              </label>
            </div>
            <DialogFooter className="border-slate-100 bg-slate-50/80 px-6 py-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                className="h-9 rounded-xl border-slate-200 bg-white"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={isSaving}
                className="h-9 rounded-xl bg-emerald-700 px-4 text-white hover:bg-emerald-800"
              >
                {isSaving && <LoaderCircle aria-hidden="true" className="animate-spin" />}
                {editingNotebook ? "Salvar alterações" : "Adicionar"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={deletingNotebook !== null}
        onOpenChange={(open) => {
          if (!open && !isSaving) setDeletingNotebook(null);
        }}
      >
        <AlertDialogContent className="rounded-2xl border-slate-200">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir notebook?</AlertDialogTitle>
            <AlertDialogDescription>
              {deletingNotebook
                ? `${deletingNotebook.marca} ${deletingNotebook.modelo} será removido permanentemente do inventário.`
                : "Este notebook será removido permanentemente do inventário."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isSaving} className="rounded-xl">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={isSaving}
              onClick={(event) => {
                event.preventDefault();
                void handleDelete();
              }}
              className="rounded-xl bg-rose-600 text-white hover:bg-rose-700"
            >
              {isSaving && <LoaderCircle aria-hidden="true" className="animate-spin" />}
              Excluir notebook
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}

function getErrorMessage(error: unknown) {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return "Ocorreu um erro inesperado. Tente novamente.";
}
