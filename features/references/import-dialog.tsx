import { FileUp, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  TextareaField,
  TextField,
} from "ues-ui";
import { useVaultStore } from "@/features/vault/store";
import { importReferences } from "./lib/citations";

const BIBTEX_EXAMPLE = `@article{farquhar1980,
  title = {A biochemical model of photosynthetic CO2 assimilation in leaves of C3 species},
  author = {Farquhar, G. D. and von Caemmerer, S. and Berry, J. A.},
  journal = {Planta}, volume = {149}, pages = {78--90}, year = {1980},
  doi = {10.1007/BF00386231}
}`;

export function ImportDialog() {
  const saveReferences = useVaultStore((state) => state.saveReferences);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"doi" | "bibtex">("doi");
  const [input, setInput] = useState({ doi: "", bibtex: "" });
  const [state, setState] = useState<{ busy: boolean; error?: string }>({ busy: false });

  const submit = async () => {
    setState({ busy: true });
    try {
      const references = await importReferences(input[mode]);
      await saveReferences(references);
      toast.success(references.length === 1 ? `Importada: ${references[0].title}` : `${references.length} referencias importadas`);
      setInput({ doi: "", bibtex: "" });
      setState({ busy: false });
      setOpen(false);
    } catch (error) {
      setState({
        busy: false,
        error: error instanceof Error && error.message.startsWith("Escribe") ? error.message : "No se pudo leer la referencia. Revisa el DOI o el formato BibTeX.",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <FileUp /> Importar
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Importar referencias</DialogTitle>
          <DialogDescription>Desde un DOI (consulta doi.org) o pegando entradas BibTeX.</DialogDescription>
        </DialogHeader>
        <Tabs value={mode} onValueChange={(value) => setMode(value as "doi" | "bibtex")}>
          <TabsList variant="segmented">
            <TabsTrigger value="doi">DOI</TabsTrigger>
            <TabsTrigger value="bibtex">BibTeX</TabsTrigger>
          </TabsList>
          <TabsContent value="doi" className="pt-2">
            <TextField
              label="DOI o URL"
              placeholder="10.1093/jxb/51.345.659"
              value={input.doi}
              error={state.error}
              onChange={(event) => setInput({ ...input, doi: event.target.value })}
              onKeyDown={(event) => event.key === "Enter" && void submit()}
            />
          </TabsContent>
          <TabsContent value="bibtex" className="pt-2">
            <TextareaField
              label="Entradas BibTeX"
              rows={8}
              className="font-mono text-xs"
              placeholder={BIBTEX_EXAMPLE}
              value={input.bibtex}
              error={state.error}
              onChange={(event) => setInput({ ...input, bibtex: event.target.value })}
            />
          </TabsContent>
        </Tabs>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button disabled={state.busy || !input[mode].trim()} onClick={submit}>
            {state.busy && <Loader2 className="animate-spin" />} Importar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
