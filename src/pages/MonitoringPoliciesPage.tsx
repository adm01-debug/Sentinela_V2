/**
 * Política pública de transparência sobre monitoramento.
 *
 * Existe porque o `PolicyGate` (que envolve TODA rota autenticada) linkava para
 * `/monitoring-policies`, e essa rota nunca foi criada: o funcionário clicava em
 * "Ver Políticas de Monitoramento" durante o aceite obrigatório e caça no catch-all
 * do 404. A tela de administração (`/admin/monitoring-policies`) não serve de
 * destino: fica sob `AdminGuard` e o `monitoring_settings` tem RLS só para admin,
 * então quem precisa ler a política (o colaborador monitorado) não consegue abrir.
 *
 * Por isso o conteúdo aqui é fixo e público: é a declaração de transparência, não
 * a configuração operacional. A configuração real (intervalo de captura, apps,
 * horário) continua em monitoring_settings, visível apenas para administradores.
 */
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  Monitor,
  Camera,
  MapPin,
  Keyboard,
  Clock,
  Database,
  Lock,
  FileText,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface Section {
  icon: typeof Monitor;
  title: string;
  paragraphs: string[];
}

const sections: Section[] = [
  {
    icon: Monitor,
    title: "O que é coletado",
    paragraphs: [
      "Durante a jornada de trabalho e em equipamento corporativo, o Sentinela registra indicadores de atividade do dispositivo: tempo de uso, aplicativos abertos e títulos de janela, endereços de site acessados e períodos de inatividade.",
      "A coleta tem a finalidade exclusiva de segurança da informação, prevenção a vazamento de dados (DLP) e apuração de produtividade contratada.",
    ],
  },
  {
    icon: Camera,
    title: "Capturas de tela",
    paragraphs: [
      "Capturas de tela periódicas podem ser registradas para auditoria de segurança. As imagens ficam armazenadas em repositório privado, com acesso restrito a administradores autorizados, e possuem prazo de retenção definido pela política de retenção da empresa.",
    ],
  },
  {
    icon: MapPin,
    title: "Localização",
    paragraphs: [
      "O registro de localização só ocorre quando a empresa habilita essa opção e o colaborador autoriza expressamente no momento do aceite. É usado para validar acessos remotos e pontos de trabalho, nunca para rastreamento fora do expediente.",
    ],
  },
  {
    icon: Keyboard,
    title: "Teclado e conteúdo digitado",
    paragraphs: [
      "Quando habilitado, o sistema registra apenas o volume de atividade (contagem de eventos) para medir produtividade. O conteúdo digitado em formulários, senhas e dados pessoais não é armazenado.",
    ],
  },
  {
    icon: Clock,
    title: "Horário e limites",
    paragraphs: [
      "A coleta respeita a jornada de trabalho configurada. Fora do horário de expediente, o agente permanece inativo e não envia informações.",
    ],
  },
  {
    icon: Database,
    title: "Retenção e direitos",
    paragraphs: [
      "Os dados são mantidos pelo prazo da política de retenção corporativa e depois eliminados. Nos termos da LGPD (Lei 13.709/2018), o titular pode solicitar confirmação de tratamento, acesso, correção, portabilidade e eliminação dos seus dados.",
      "Para exercer esses direitos, procure o Departamento de TI ou o Encarregado de Proteção de Dados (DPO) da empresa.",
    ],
  },
];

export default function MonitoringPoliciesPage() {
  return (
    <div className="bg-background min-h-screen">
      <div className="mx-auto max-w-3xl px-4 py-10">
        <header className="mb-8 flex items-start gap-4">
          <div className="bg-primary/10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full">
            <ShieldCheck className="text-primary h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Política de Monitoramento</h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Transparência sobre os dados coletados no ambiente corporativo.
            </p>
          </div>
        </header>

        <div className="space-y-4">
          {sections.map(({ icon: Icon, title, paragraphs }) => (
            <Card key={title}>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Icon className="text-muted-foreground h-4 w-4" />
                  {title}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground space-y-2 text-sm leading-relaxed">
                {paragraphs.map((p) => (
                  <p key={p.slice(0, 40)}>{p}</p>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="bg-muted/50 mt-6 flex items-start gap-3 rounded-lg border p-4">
          <Lock className="text-muted-foreground mt-0.5 h-4 w-4 shrink-0" />
          <p className="text-muted-foreground text-sm">
            As informações coletadas são tratadas como confidenciais, com controle de acesso por
            perfil e registro de auditoria de quem consulta.
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t pt-6 sm:flex-row">
          <Button asChild>
            <Link to="/dashboard">
              <FileText className="mr-2 h-4 w-4" />
              Voltar ao sistema
            </Link>
          </Button>
        </div>

        <p className="text-muted-foreground mt-6 text-xs">
          Em caso de dúvidas sobre este tratamento, entre em contato com o Departamento de TI.
        </p>
      </div>
    </div>
  );
}
