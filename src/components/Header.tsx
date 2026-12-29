import { memo, useEffect, useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Bell,
  Search,
  Menu,
  Sun,
  Moon,
  Monitor,
  User,
  LogOut,
  Settings,
  HelpCircle,
  BookOpen,
  CheckCircle2,
  Inbox,
  ArrowLeft,
} from "lucide-react";
import { useNavigate, useLocation, matchPath } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUIStore } from "@/stores/uiStore";
import { useTheme } from "@/providers/ThemeProvider";
import { useFeature } from "@/lib/feature-flags/provider";
import { useAuth } from "@/hooks/useAuth";
import { useHeaderNotifications } from "@/hooks/useNotifications";
import { useSendFeedback } from "@/hooks/useFeedback";
import { FeedbackForm } from "@/components/ui/Feedback";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SecurityBadge } from "@/components/security/SecurityBadge";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { SEVERITY_DOT } from "@/lib/severity";

interface HeaderProps {
  onMenuClick?: () => void;
  onCommandPaletteOpen?: () => void;
}

const severityDot: Record<string, string> = SEVERITY_DOT;
// Rotas com identificador na URL: sao telas de detalhe, onde a seta de voltar
// fica ao lado do botao do menu (que agora existe em todas as telas do celular).
const ROTAS_DE_DETALHE = [
  "/employees/:id",
  "/activities/:id",
  "/alerts/:id",
  "/violations/:id",
  "/screenshots/:id",
  "/reports/:id",
  "/admin/users/:id",
  "/admin/teams/:id",
  "/admin/departments/:id",
  "/admin/ueba/:employeeId",
  "/agents/:agentId/live",
];

export const Header = memo(function Header({ onMenuClick, onCommandPaletteOpen }: HeaderProps) {
  const { toggleSidebarCollapse } = useUIStore();
  const { theme, setTheme } = useTheme();
  // A flag `dark_mode` e quem libera o escuro: desligada no painel, o seletor
  // fica com claro/sistema e uma preferencia "dark" salva cai para claro.
  const { enabled: darkModeEnabled } = useFeature("dark_mode");

  useEffect(() => {
    if (!darkModeEnabled && theme === "dark") setTheme("light");
  }, [darkModeEnabled, theme, setTheme]);
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAllRead, markRead } = useHeaderNotifications();
  const sendFeedback = useSendFeedback();
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackErro, setFeedbackErro] = useState<string | null>(null);
  const [feedbackEnviado, setFeedbackEnviado] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();

  // Derive user display info
  const displayName = useMemo(() => {
    if (!user) return "Usuário";
    return user.name || user.email?.split("@")[0] || "Usuário";
  }, [user]);

  const displayEmail = user?.email || "";

  const initials = useMemo(() => {
    if (!displayName || displayName === "Usuário") return "U";
    return displayName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }, [displayName]);

  const handleMenuClick = () => {
    if (onMenuClick) {
      onMenuClick();
    } else {
      toggleSidebarCollapse();
    }
  };

  const handleSearchFocus = useCallback(() => {
    if (onCommandPaletteOpen) {
      onCommandPaletteOpen();
    }
  }, [onCommandPaletteOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        onCommandPaletteOpen?.();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onCommandPaletteOpen]);

  const handleMarkAllRead = () => {
    markAllRead();
  };

  const handleLogout = useCallback(async () => {
    await logout();
    navigate("/auth");
  }, [logout, navigate]);

  const ThemeIcon = theme === "dark" ? Moon : theme === "light" ? Sun : Monitor;

  const timeLabel = "agora";

  // Telas de detalhe: nelas a seta de voltar convive com o botao do menu.
  const temVoltar = ROTAS_DE_DETALHE.some((rota) => matchPath(rota, location.pathname));

  return (
    <header className="border-border/60 bg-background/95 z-sticky sticky top-0 flex h-14 items-center gap-2 border-b px-3 backdrop-blur-sm sm:px-4 md:h-12">
      {/* Mobile menu: em todas as telas, sempre na primeira posicao */}
      <Button
        variant="ghost"
        size="icon-sm"
        className="shrink-0 max-md:min-h-11 max-md:min-w-11 md:hidden"
        onClick={handleMenuClick}
        aria-label={t("header.openNavMenu")}
      >
        <Menu className="h-4 w-4" />
      </Button>

      {/* Mobile back button: so nas telas de detalhe */}
      {temVoltar && (
        <Button
          variant="ghost"
          size="icon-sm"
          className="shrink-0 max-md:min-h-11 max-md:min-w-11 md:hidden"
          onClick={() => navigate(-1)}
          aria-label={t("common.back")}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
      )}

      {/* Desktop sidebar toggle */}
      <Button
        variant="ghost"
        size="icon-sm"
        className="hidden shrink-0 md:inline-flex"
        onClick={toggleSidebarCollapse}
        aria-label={t("header.toggleSidebar")}
      >
        <Menu className="h-4 w-4" />
      </Button>

      {/* Search */}
      <div className="max-w-sm flex-1">
        <div className="relative">
          <Search className="text-muted-foreground absolute top-1/2 left-2 h-3.5 w-3.5 -translate-y-1/2" />
          <Input
            type="search"
            placeholder={t("header.searchPlaceholder")}
            className="bg-muted/40 hover:border-border focus:border-primary h-8 w-full cursor-pointer border-transparent pl-7 text-base transition-colors md:text-sm"
            aria-label={t("header.searchLabel")}
            readOnly
            onClick={handleSearchFocus}
          />
          <kbd className="bg-muted text-muted-foreground absolute top-1/2 right-2 hidden h-5 -translate-y-1/2 items-center gap-0.5 rounded-sm border px-1.5 text-xs font-medium sm:inline-flex">
            ⌘K
          </kbd>
        </div>
      </div>

      <Dialog open={feedbackOpen} onOpenChange={setFeedbackOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("feedback.title")}</DialogTitle>
          </DialogHeader>
          <FeedbackForm
            title={t("feedback.subtitle")}
            placeholder={t("feedback.placeholder")}
            submitLabel={t("feedback.submit")}
            onSubmit={async ({ rating, feedback }) => {
              setFeedbackErro(null);
              try {
                await sendFeedback.mutateAsync({ rating, message: feedback });
                setFeedbackOpen(false);
                setFeedbackEnviado(true);
              } catch (e) {
                setFeedbackErro(e instanceof Error ? e.message : t("feedback.error"));
              }
            }}
          />
          {sendFeedback.isPending && (
            <p className="text-muted-foreground text-center text-xs">{t("feedback.sending")}</p>
          )}
          {feedbackErro && (
            <p role="alert" className="text-destructive text-center text-xs">
              {feedbackErro}
            </p>
          )}
          {feedbackEnviado && (
            <p role="status" className="text-success text-center text-xs">
              {t("feedback.done")}
            </p>
          )}
        </DialogContent>
      </Dialog>

      <div className="ml-auto flex shrink-0 items-center gap-1">
        {/* Estado da sessão: conexão segura, inatividade e autenticação */}
        <SecurityBadge />

        {/* Status */}
        <div
          className="mr-0.5 hidden items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium sm:flex"
          aria-label="Sistema online"
        >
          <span className="relative flex h-1.5 w-1.5">
            <span className="bg-success absolute inline-flex h-full w-full animate-ping rounded-full opacity-75" />
            <span className="bg-success relative inline-flex h-1.5 w-1.5 rounded-full" />
          </span>
          <span className="text-success hidden lg:inline">Online</span>
          <span className="text-muted-foreground font-normal">· {timeLabel}</span>
        </div>

        {/* Theme */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t("header.changeTheme")}
              className="shrink-0 max-md:min-h-11 max-md:min-w-11"
            >
              <ThemeIcon className="h-3.5 w-3.5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-36">
            <DropdownMenuItem onClick={() => setTheme("light")} className="gap-2 text-xs">
              <Sun className="h-3.5 w-3.5" />
              {t("header.themeLight")}
            </DropdownMenuItem>
            {darkModeEnabled && (
              <DropdownMenuItem onClick={() => setTheme("dark")} className="gap-2 text-xs">
                <Moon className="h-3.5 w-3.5" />
                {t("header.themeDark")}
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={() => setTheme("system")} className="gap-2 text-xs">
              <Monitor className="h-3.5 w-3.5" />
              {t("header.themeSystem")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Notifications */}
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              className="relative shrink-0 max-md:min-h-11 max-md:min-w-11"
              aria-label={
                unreadCount > 0
                  ? t("header.notificationsWithCount", { count: unreadCount })
                  : t("header.notifications")
              }
            >
              <Bell className="h-3.5 w-3.5" />
              {unreadCount > 0 && (
                <span className="bg-destructive text-destructive-foreground absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-xs font-bold">
                  {unreadCount}
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-80 p-0">
            <div className="flex items-center justify-between border-b px-4 py-2.5">
              <h4 className="text-foreground text-sm font-semibold">Notificações</h4>
              {unreadCount > 0 && (
                <Button
                  variant="ghost"
                  size="xs"
                  className="gap-1 px-2 text-xs"
                  onClick={handleMarkAllRead}
                >
                  <CheckCircle2 className="h-3 w-3" />
                  Marcar lidas
                </Button>
              )}
            </div>
            <ScrollArea className="h-[260px]">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <Inbox className="text-muted-foreground mb-2 h-8 w-8" />
                  <p className="text-muted-foreground text-sm font-medium">Nenhuma notificação</p>
                  <p className="text-muted-foreground text-xs">Tudo tranquilo por aqui</p>
                </div>
              ) : (
                <div className="divide-border divide-y">
                  {notifications.map((notif) => (
                    <button
                      key={notif.id}
                      type="button"
                      className="hover:bg-muted/50 flex w-full cursor-pointer gap-2.5 p-3 text-left transition-colors"
                      onClick={() => {
                        markRead(notif.id);
                        navigate("/alerts");
                      }}
                    >
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${severityDot[notif.severity]}`}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-foreground text-sm leading-snug font-medium">
                          {notif.title}
                        </p>
                        <p className="text-muted-foreground mt-0.5 truncate text-xs">
                          {notif.description}
                        </p>
                        <p className="text-muted-foreground mt-0.5 text-xs">{notif.time}</p>
                      </div>
                      {!notif.read && (
                        <Badge
                          variant="secondary"
                          className="bg-primary/10 text-primary h-5 shrink-0 self-start border-0 text-xs"
                        >
                          Novo
                        </Badge>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </ScrollArea>
            <div className="border-t px-4 py-1.5">
              <Button
                variant="ghost"
                size="xs"
                className="w-full text-base md:text-xs"
                onClick={() => navigate("/alerts")}
              >
                Ver todas as notificações
              </Button>
            </div>
          </PopoverContent>
        </Popover>

        <Separator orientation="vertical" className="mx-0.5 hidden h-5 sm:block" />

        {/* User */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              size="icon-sm"
              variant="ghost"
              className="relative rounded-full p-0 max-md:min-h-11 max-md:min-w-11"
              aria-label={t("header.userMenuWithInitials", { initials })}
            >
              <Avatar className="ring-primary/10 hover:ring-primary/30 h-7 w-7 ring-2 transition-shadow">
                <AvatarImage src={user?.avatar || ""} alt={displayName} />
                <AvatarFallback className="from-primary/20 to-accent/20 text-primary bg-gradient-to-br text-xs font-semibold">
                  {initials}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="py-2 font-normal">
              <div className="flex items-center gap-3">
                <Avatar className="h-9 w-9">
                  <AvatarImage src={user?.avatar || ""} alt={displayName} />
                  <AvatarFallback className="from-primary/20 to-accent/20 text-primary bg-gradient-to-br text-xs font-semibold">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex min-w-0 flex-col space-y-0.5">
                  <p className="truncate text-sm leading-none font-medium">{displayName}</p>
                  <p className="text-muted-foreground truncate text-xs">{displayEmail}</p>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => navigate("/settings/profile")}
              className="cursor-pointer gap-2 text-xs"
            >
              <User className="h-3.5 w-3.5" />
              {t("header.myProfile")}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => navigate("/settings")}
              className="cursor-pointer gap-2 text-xs"
            >
              <Settings className="h-3.5 w-3.5" />
              {t("nav.settings")}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => navigate(ROUTES.HELP)}
              className="cursor-pointer gap-2 text-xs"
            >
              <BookOpen className="h-3.5 w-3.5" />
              {t("header.helpCenter")}
            </DropdownMenuItem>
            <DropdownMenuItem
              className="cursor-pointer gap-2 text-xs"
              onSelect={(e) => {
                e.preventDefault();
                setFeedbackErro(null);
                setFeedbackOpen(true);
              }}
            >
              <HelpCircle className="h-3.5 w-3.5" />
              {t("header.help")}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <LanguageSwitcher />
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleLogout}
              className="text-destructive focus:text-destructive cursor-pointer gap-2 text-xs"
            >
              <LogOut className="h-3.5 w-3.5" />
              {t("header.logout")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
});

export default Header;
