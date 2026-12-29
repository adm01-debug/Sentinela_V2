import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Home,
  Users,
  Activity,
  Monitor,
  Timer,
  FolderKanban,
  ClipboardList,
  UserCheck,
  BarChart,
  Shield,
  Bell,
  Camera,
  Globe,
  BarChart3,
  FileText,
  Brain,
  Building2,
  Calendar,
  Clock,
  Gamepad2,
  UserCog,
  ScrollText,
  Download,
  Webhook,
  Settings,
  Key,
  Loader2,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { PATH_BY_RESULT_TYPE, useCommandSearch } from "@/hooks/useCommandSearch";
import { getRouteName } from "@/constants/route-names";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const commandGroups = [
  {
    heading: "Principal",
    items: [
      { icon: Home, path: "/dashboard" },
      { icon: Users, path: "/employees" },
      { icon: Activity, path: "/activities" },
      { icon: Monitor, path: "/monitoring" },
    ],
  },
  {
    heading: "Ponto & Horas",
    items: [
      { icon: Timer, path: "/time-clock" },
      { icon: FolderKanban, path: "/projects" },
      { icon: ClipboardList, path: "/timesheets" },
      { icon: UserCheck, path: "/attendance" },
      { icon: BarChart, path: "/hours-tracking" },
    ],
  },
  {
    heading: "Segurança",
    items: [
      { icon: Shield, path: "/violations" },
      { icon: Bell, path: "/alerts" },
      { icon: Camera, path: "/screenshots" },
      { icon: Globe, path: "/internet-access" },
    ],
  },
  {
    heading: "Análises",
    items: [
      { icon: BarChart3, path: "/analytics" },
      { icon: FileText, path: "/reports" },
      { icon: Brain, path: "/ai-analysis" },
      { icon: Brain, path: "/ai/recommendations" },
      { icon: BarChart3, path: "/ai/trends" },
    ],
  },
  {
    heading: "Organização",
    items: [
      { icon: Building2, path: "/admin/departments" },
      { icon: Users, path: "/admin/teams" },
      { icon: Calendar, path: "/calendar" },
      { icon: Clock, path: "/work-schedules" },
      { icon: Gamepad2, path: "/gamification" },
    ],
  },
  {
    heading: "Administração",
    items: [
      { icon: UserCog, path: "/admin/users" },
      { icon: Shield, path: "/admin/roles" },
      { icon: ScrollText, path: "/admin/audit" },
      { icon: Download, path: "/export" },
    ],
  },
  {
    heading: "Configurações",
    items: [
      { icon: Settings, path: "/settings" },
      { icon: Key, path: "/settings/api" },
      { icon: Webhook, path: "/integrations" },
    ],
  },
];

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const { results, loading } = useCommandSearch(query);

  const handleSelect = useCallback(
    (path: string) => {
      onOpenChange(false);
      setQuery("");
      navigate(path);
    },
    [navigate, onOpenChange]
  );

  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (!next) setQuery("");
      onOpenChange(next);
    },
    [onOpenChange]
  );

  return (
    <CommandDialog open={open} onOpenChange={handleOpenChange}>
      <CommandInput
        value={query}
        onValueChange={setQuery}
        placeholder="Buscar página, ação ou funcionário..."
      />
      <CommandList>
        <CommandEmpty>Nenhum resultado encontrado.</CommandEmpty>
        {results.length > 0 && (
          <>
            <CommandGroup heading="Funcionários, violações e atividades">
              {results.map((result) => (
                <CommandItem
                  key={`${result.type}-${result.id}`}
                  value={`${result.type} ${result.title} ${result.description}`}
                  onSelect={() => handleSelect(PATH_BY_RESULT_TYPE[result.type](result.id))}
                  className="cursor-pointer gap-2"
                >
                  <Activity className="text-muted-foreground h-4 w-4" />
                  <span>{result.title}</span>
                  {result.description && (
                    <span className="text-muted-foreground truncate text-xs">
                      {result.description}
                    </span>
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandSeparator />
          </>
        )}
        {loading && (
          <div className="text-muted-foreground flex items-center gap-2 px-3 py-2 text-xs">
            <Loader2 className="h-3 w-3 animate-spin" />
            <span>Buscando em funcionários, violações e atividades...</span>
          </div>
        )}
        {commandGroups.map((group, i) => (
          <div key={group.heading}>
            {i > 0 && <CommandSeparator />}
            <CommandGroup heading={group.heading}>
              {group.items.map((item) => (
                <CommandItem
                  key={item.path}
                  onSelect={() => handleSelect(item.path)}
                  className="cursor-pointer gap-2"
                >
                  <item.icon className="text-muted-foreground h-4 w-4" />
                  <span>{getRouteName(item.path, t) ?? item.path}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </div>
        ))}
      </CommandList>
    </CommandDialog>
  );
}
