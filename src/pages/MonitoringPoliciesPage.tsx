/**
 * Pol?tica p?blica de transpar?ncia sobre monitoramento.
 *
 * Existe porque o `PolicyGate` (que envolve TODA rota autenticada) linkava para
 * `/monitoring-policies`, e essa rota nunca foi criada: o funcion?rio clicava em
 * "Ver Pol?ticas de Monitoramento" durante o aceite obrigat?rio e ca?a no catch-all
 * do 404. A tela de administra??o (`/admin/monitoring-policies`) n?o serve de
 * destino: fica sob `AdminGuard` e o `monitoring_settings` tem RLS s? para admin,
 * ent?o quem precisa ler a pol?tica (o colaborador monitorado) n?o consegue abrir.
 *
 * Por isso o conte?do aqui ? fixo e p?blico: ? a declara??o de transpar?ncia, n?o
 * a configura??o operacional. A configura??o real (intervalo de captura, apps,
 * hor?rio) continua em monitoring_settings, vis?vel apenas para administradores.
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
    title: "O que ? coletado",
    paragraphs: [
      "Durante a jornada de trabalho e em equipamento corporativo, o Sentinela registra indicadores de atividade do dispositivo: tempo de uso, aplicativos abertos e t?tulos de janela, endere?os de site acessados e per?odos de inatividade.",
      "A coleta tem a finalidade exclusiva de seguran?a da informa??o, preven??o a vazamento de dados (DLP) e apura??o de produtividade contratada.",
    ],
  },
  {
    icon: Camera,
    title: "Capturas de tela",
    paragraphs: [
      "Capturas de tela peri?dicas podem ser registradas para auditoria de seguran?a. As imagens ficam armazenadas em reposit?rio privado, com acesso restrito a administradores autorizados, e possuem prazo de reten??o definido pela pol?tica de reten??o da empresa.",
    ],
  },
  {
    icon: MapPin,
    title: "Localiza??o",
    paragraphs: [
      "O registro de localiza??o s? ocorre quando a empresa habilita essa op??o e o colaborador autoriza expressamente no momento do aceite. ? usado para validar acessos remotos e pontos de trabalho, nunca para rastreamento fora do expediente.",
    ],
  },
  {
    icon: Keyboard,
    title: "Teclado e conte?do digitado",
    paragraphs: [
      "Quando habilitado, o sistema registra apenas o volume de atividade (contagem de eventos) para medir produtividade. O conte?do digitado em formul?rios, senhas e dados pessoais n?o ? armazenado.",
    ],
  },
  {
    icon: Clock,
    title: "Hor?rio e limites",
    paragraphs: [
      "A coleta respeita a jornada de trabalho configurada. Fora do hor?rio de expediente, o agente permanece inativo e n?o envia informa??es.",
    ],
  },
  {
    icon: Database,
    title: "Reten??o e direitos",
    paragraphs: [
      "Os dados s?o mantidos pelo prazo da pol?tica de reten??o corporativa e depois eliminados. Nos termos da LGPD (Lei 13.709/2018), o titular pode solicitar confirma??o de tratamento, acesso, corre??o, portabilidade e elimina??o dos seus dados.",
      "Para exercer esses direitos, procure o Departamento de TI ou o Encarregado de Prote??o de Dados (DPO) da empresa.",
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
            <h1 className="text-2xl font-semibold tracking-tight">Pol?tica de Monitoramento</h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Transpar?ncia sobre os dados coletados no ambiente corporativo.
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
            As informa??es coletadas s?o tratadas como confidenciais, com controle de acesso por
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
          Em caso de d?vidas sobre este tratamento, entre em contato com o Departamento de TI.
        </p>
      </div>
    </div>
  );
}
