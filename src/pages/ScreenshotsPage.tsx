import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { AlertTriangle, Grid, List, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DatePicker } from "@/components/ui/DatePicker";
import { ImageGallery } from "@/components/ui/ImageGallery";
import { Skeleton } from "@/components/ui/skeleton";
import { useScreenshots } from "@/hooks/useScreenshots";
import { useEmployees } from "@/hooks/useEmployees";
import { PageHeader } from "@/components/layout/PageHeader";
import { getErrorMessage } from "@/utils/error";

interface EmployeeItem {
  id: string;
  name: string;
}

/** Valor do Select para "sem filtro": o Radix nao aceita item com value vazio. */
const TODOS = "__todos__";

export default function ScreenshotsPage() {
  const navigate = useNavigate();
  const [view, setView] = useState<"grid" | "list">("grid");
  const [employeeId, setEmployeeId] = useState("");
  const [date, setDate] = useState<Date>();
  const [search, setSearch] = useState("");

  const { data: employeesData } = useEmployees();
  const employees: EmployeeItem[] = Array.isArray(employeesData) ? employeesData : [];
  const {
    data: screenshots,
    isLoading,
    isError,
    error,
  } = useScreenshots(employeeId, date?.toISOString() || "");

  // O campo prometia "Buscar por aplicação" e o valor era lido apenas no
  // proprio `value=`: digitar nao filtrava nada. Busca sem acento e sem
  // diferenciar caixa, sobre aplicacao e nome do funcionário.
  const termo = search.trim().toLowerCase();
  const filtrados = (screenshots || []).filter((s) => {
    if (!termo) return true;
    const alvo = `${s.app_name ?? ""} ${s.employee_name ?? ""}`.toLowerCase();
    return alvo.includes(termo);
  });

  const images = filtrados.map((s) => ({
    id: s.id,
    src: s.url,
    alt: s.app_name || "",
    title: `${s.employee_name} - ${format(new Date(s.captured_at), "dd/MM/yyyy HH:mm")}`,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        showBackButton={false}
        title="Capturas de tela"
        actions={
          <div className="flex gap-2">
            <Button
              variant={view === "grid" ? "secondary" : "outline"}
              size="icon"
              onClick={() => setView("grid")}
            >
              <Grid className="h-4 w-4" />
              <span className="sr-only">Ver em grade</span>
            </Button>
            <Button
              variant={view === "list" ? "secondary" : "outline"}
              size="icon"
              onClick={() => setView("list")}
            >
              <List className="h-4 w-4" />
              <span className="sr-only">Ver em lista</span>
            </Button>
          </div>
        }
      />
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[180px] flex-1">
          <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
          <Input
            placeholder="Buscar por aplicação..."
            className="h-9 pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select
          value={employeeId || TODOS}
          onValueChange={(v) => setEmployeeId(v === TODOS ? "" : v)}
        >
          <SelectTrigger className="h-9 w-full sm:w-[200px]">
            <SelectValue placeholder="Funcionário" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={TODOS}>Todos os funcionários</SelectItem>
            {employees?.map((e) => (
              <SelectItem key={e.id} value={e.id}>
                {e.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <DatePicker
          date={date}
          onDateChange={setDate}
          placeholder="Selecionar data"
          className="h-9 w-full sm:w-[220px]"
        />
        {(termo || employeeId || date) && (
          <Button
            size="sm"
            variant="ghost"
            className=""
            onClick={() => {
              setSearch("");
              setEmployeeId("");
              setDate(undefined);
            }}
          >
            Limpar filtros
          </Button>
        )}
      </div>
      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <Skeleton key={i} className="aspect-video" />
          ))}
        </div>
      ) : isError ? (
        <div className="text-destructive py-12 text-center">
          <AlertTriangle className="mx-auto mb-3 h-10 w-10 opacity-70" aria-hidden />
          <p className="font-medium">Não foi possível carregar as capturas.</p>
          <p className="text-muted-foreground mt-1 text-sm">{getErrorMessage(error)}</p>
        </div>
      ) : images.length === 0 ? (
        <div className="text-muted-foreground py-12 text-center">
          {termo || employeeId || date
            ? "Nenhuma captura corresponde aos filtros."
            : "Nenhum screenshot encontrado."}
        </div>
      ) : (
        <>
          <p className="text-muted-foreground text-sm">
            {images.length === 1 ? "1 captura" : `${images.length} capturas`}
            {termo ? ` para "${search.trim()}"` : ""}
          </p>
          <ImageGallery
            images={images}
            columns={view === "grid" ? 4 : 2}
            onSelect={(index) => {
              const alvo = images[index]?.id;
              if (alvo) navigate(`/screenshots/${alvo}`);
            }}
          />
        </>
      )}
    </div>
  );
}
