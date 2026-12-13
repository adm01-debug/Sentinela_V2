/**
 * Central de ajuda em /help.
 *
 * O item "Ajuda" do menu do usuario (`components/user/UserMenu.tsx`) aponta para
 * /help desde que o menu existe, mas a rota nunca foi registrada: o clique caia
 * no catch-all do 404. E o mesmo caso de /monitoring-policies, que foi resolvido
 * criando a pagina.
 *
 * Aqui so entra rota registrada em AppRoutes. Nada de "em breve".
 */
import { Link } from "react-router-dom";
import { BookOpen, HelpCircle, Keyboard, Plug, ShieldCheck, UserCog } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ROUTES } from "@/constants";

interface HelpLink {
  label: string;
  description: string;
  to: string;
}

interface HelpSection {
  icon: typeof BookOpen;
  title: string;
  description: string;
  links: HelpLink[];
}

const sections: HelpSection[] = [
  {
    icon: BookOpen,
    title: "Primeiros passos",
    description: "Cadastro de quem e monitorado e como o trabalho e organizado.",
    links: [
      {
        label: "Funcionarios",
        description: "Lista com produtividade, departamento e equipe de cada colaborador.",
        to: ROUTES.EMPLOYEES,
      },
      {
        label: "Cadastrar funcionario",
        description: "Nome, e-mail, departamento, cargo e equipe.",
        to: ROUTES.EMPLOYEE_CREATE,
      },
      {
        label: "Departamentos e equipes",
        description: "Estrutura usada pelos filtros e pelos relatorios por area.",
        to: ROUTES.ADMIN_DEPARTMENTS,
      },
    ],
  },
  {
    icon: ShieldCheck,
    title: "Monitoramento e privacidade",
    description: "O que e coletado, com que finalidade e por quanto tempo.",
    links: [
      {
        label: "Politica de monitoramento",
        description: "Declaracao de transparencia exigida no aceite do colaborador.",
        to: "/monitoring-policies",
      },
      {
        label: "Atividades",
        description: "Aplicativos, janelas e sites registrados durante a jornada.",
        to: ROUTES.ACTIVITIES,
      },
      {
        label: "Capturas de tela",
        description: "Evidencias armazenadas, com acesso restrito a administradores.",
        to: ROUTES.SCREENSHOTS,
      },
    ],
  },
  {
    icon: UserCog,
    title: "Conta e seguranca",
    description: "Seus dados, autenticacao em dois fatores e avisos.",
    links: [
      {
        label: "Meu perfil",
        description: "Nome, foto e dados de contato da sua conta.",
        to: ROUTES.SETTINGS_PROFILE,
      },
      {
        label: "Seguranca da conta",
        description: "Senha, verificacao em duas etapas e sessoes ativas.",
        to: ROUTES.SETTINGS_SECURITY,
      },
      {
        label: "Notificacoes",
        description: "Escolher quais alertas chegam por e-mail e no sistema.",
        to: ROUTES.SETTINGS_NOTIFICATIONS,
      },
    ],
  },
  {
    icon: Plug,
    title: "Integracoes e API",
    description: "Conectar o Sentinela a outros sistemas da empresa.",
    links: [
      {
        label: "Integracoes",
        description: "Fontes de dados e servicos conectados.",
        to: ROUTES.SETTINGS_INTEGRATIONS,
      },
      {
        label: "Referencia da API",
        description: "Endpoints, autenticacao e exemplos de chamada.",
        to: "/docs/api",
      },
      {
        label: "Chaves de API",
        description: "Criar e revogar chaves de acesso programatico.",
        to: ROUTES.SETTINGS_API,
      },
    ],
  },
];

const shortcuts: { keys: string; action: string }[] = [
  { keys: "Alt + D", action: "Ir para o Dashboard" },
  { keys: "Alt + E", action: "Ir para Funcionarios" },
  { keys: "Alt + A", action: "Ir para Alertas" },
  { keys: "Alt + R", action: "Ir para Relatorios" },
  { keys: "Alt + S", action: "Ir para Configuracoes" },
  { keys: "Shift + ?", action: "Mostrar a lista de atalhos" },
  { keys: "Esc", action: "Voltar para a pagina anterior" },
];

export default function HelpPage() {
  return (
    <div className="space-y-6">
      <header className="flex items-start gap-4">
        <div className="bg-primary/10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full">
          <HelpCircle className="text-primary h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Central de ajuda</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Onde encontrar cada tela do Sentinela e como falar com quem administra a sua conta.
          </p>
        </div>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        {sections.map(({ icon: Icon, title, description, links }) => (
          <Card key={title}>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <Icon className="text-muted-foreground h-4 w-4" />
                {title}
              </CardTitle>
              <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-1">
              {links.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="hover:bg-muted/60 -mx-2 flex flex-col rounded-md px-2 py-2 transition-colors"
                >
                  <span className="text-sm font-medium">{link.label}</span>
                  <span className="text-muted-foreground text-xs">{link.description}</span>
                </Link>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <Keyboard className="text-muted-foreground h-4 w-4" />
            Atalhos de teclado
          </CardTitle>
          <CardDescription>
            Funcionam fora de campos de texto. A lista tambem abre com Shift + ?.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="divide-border divide-y">
            {shortcuts.map((shortcut) => (
              <li key={shortcut.keys} className="flex items-center justify-between gap-4 py-2">
                <span className="text-muted-foreground text-sm">{shortcut.action}</span>
                <kbd className="bg-muted text-muted-foreground rounded border px-2 py-0.5 font-mono text-xs">
                  {shortcut.keys}
                </kbd>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <div className="bg-muted/50 flex items-start gap-3 rounded-lg border p-4">
        <ShieldCheck className="text-muted-foreground mt-0.5 h-4 w-4 shrink-0" />
        <p className="text-muted-foreground text-sm">
          Duvida sobre um dado especifico ou sobre o tratamento das suas informacoes? Fale com o
          administrador da conta da sua empresa — ele responde pelo acesso, pelos prazos de retencao
          e pelos pedidos previstos na LGPD.
        </p>
      </div>
    </div>
  );
}
