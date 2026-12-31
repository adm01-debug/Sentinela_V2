import { lazy, Suspense } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { ROUTES } from "@/constants";
import { MainLayout } from "@/layouts/MainLayout";
import { BrandedSplash } from "@/components/ui/LoadingSpinner";
import { RouteErrorBoundary } from "@/components/layout/RouteErrorBoundary";

// ============================================================
// LAZY LOADED PAGES
// ============================================================

const Auth = lazy(() => import("@/pages/Auth"));
const ForgotPasswordPage = lazy(() => import("@/pages/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("@/pages/ResetPasswordPage"));
const DashboardPage = lazy(() => import("@/pages/DashboardPage"));
const HelpPage = lazy(() => import("@/pages/HelpPage"));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));
const EmployeesPage = lazy(() => import("@/pages/EmployeesPage"));
const EmployeeDetailPage = lazy(() => import("@/pages/EmployeeDetailPage"));
const EmployeeCreatePage = lazy(() => import("@/pages/EmployeeCreatePage"));
const ActivitiesPage = lazy(() => import("@/pages/ActivitiesPage"));
const ActivityDetailPage = lazy(() => import("@/pages/ActivityDetailPage"));
const ActivityTimelinePage = lazy(() => import("@/pages/ActivityTimelinePage"));
const AnalyticsPage = lazy(() => import("@/pages/AnalyticsPage"));
const AnalyticsProductivityPage = lazy(() => import("@/pages/AnalyticsProductivityPage"));
const AnalyticsApplicationsPage = lazy(() => import("@/pages/AnalyticsApplicationsPage"));
const AnalyticsTrendsPage = lazy(() => import("@/pages/AnalyticsTrendsPage"));
const ReportsPage = lazy(() => import("@/pages/ReportsPage"));
const ReportDetailPage = lazy(() => import("@/pages/ReportDetailPage"));
const CustomReportsPage = lazy(() => import("@/pages/CustomReportsPage"));
const CustomMetricsPage = lazy(() => import("@/pages/CustomMetricsPage"));
const ScheduledReportsPage = lazy(() => import("@/pages/ScheduledReportsPage"));
const AlertsPage = lazy(() => import("@/pages/AlertsPage"));
const AlertDetailPage = lazy(() => import("@/pages/AlertDetailPage"));
const MonitoringPage = lazy(() => import("@/pages/MonitoringPage"));
const ViolationsPage = lazy(() => import("@/pages/ViolationsPage"));
const ViolationDetailPage = lazy(() => import("@/pages/ViolationDetailPage"));
const SettingsPage = lazy(() => import("@/pages/SettingsPage"));
const ProfileSettingsPage = lazy(() => import("@/pages/ProfileSettingsPage"));
const SecuritySettingsPage = lazy(() => import("@/pages/SecuritySettingsPage"));
const NotificationSettingsPage = lazy(() => import("@/pages/NotificationSettingsPage"));
const IntegrationSettingsPage = lazy(() => import("@/pages/IntegrationSettingsPage"));
const BillingSettingsPage = lazy(() => import("@/pages/BillingSettingsPage"));
const ApiKeysPage = lazy(() => import("@/pages/ApiKeysPage"));
const UsersPage = lazy(() => import("@/pages/UsersPage"));
const InviteUserPage = lazy(() => import("@/pages/InviteUserPage"));
const UserDetailPage = lazy(() => import("@/pages/UserDetailPage"));
const RolesPage = lazy(() => import("@/pages/RolesPage"));
const TeamsPage = lazy(() => import("@/pages/TeamsPage"));
const TeamDetailPage = lazy(() => import("@/pages/TeamDetailPage"));
const DepartmentsPage = lazy(() => import("@/pages/DepartmentsPage"));
const DepartmentDetailPage = lazy(() => import("@/pages/DepartmentDetailPage"));
const AuditLogPage = lazy(() => import("@/pages/AuditLogPage"));
const AdminSecurityPage = lazy(() => import("@/pages/AdminSecurityPage"));
const DevicesPage = lazy(() => import("@/pages/DevicesPage"));
const ScreenshotsPage = lazy(() => import("@/pages/ScreenshotsPage"));
const ScreenshotDetailPage = lazy(() => import("@/pages/ScreenshotDetailPage"));
const IntegrationsPage = lazy(() => import("@/pages/IntegrationsPage"));
const WebhooksPage = lazy(() => import("@/pages/WebhooksPage"));
const WhatsAppIntegrationPage = lazy(() => import("@/pages/WhatsAppIntegrationPage"));
const CalendarPage = lazy(() => import("@/pages/CalendarPage"));
const GeofencingPage = lazy(() => import("@/pages/GeofencingPage"));
const WorkSchedulesPage = lazy(() => import("@/pages/WorkSchedulesPage"));
const CompliancePage = lazy(() => import("@/pages/CompliancePage"));
const AIAnalysisPage = lazy(() => import("@/pages/AIAnalysisPage"));
const SmartRecommendationsPage = lazy(() => import("@/pages/SmartRecommendationsPage"));
const TrendForecastPage = lazy(() => import("@/pages/TrendForecastPage"));
const GamificationPage = lazy(() => import("@/pages/GamificationPage"));
const InternetAccessPage = lazy(() => import("@/pages/InternetAccessPage"));
const GeofenceViolationsPage = lazy(() => import("@/pages/GeofenceViolationsPage"));
const TimeClockPage = lazy(() => import("@/pages/TimeClockPage"));
const ProjectsPage = lazy(() => import("@/pages/ProjectsPage"));
const TimesheetsPage = lazy(() => import("@/pages/TimesheetsPage"));
const AttendancePage = lazy(() => import("@/pages/AttendancePage"));
const HoursTrackingPage = lazy(() => import("@/pages/HoursTrackingPage"));
const AdminTelemetriaPage = lazy(() => import("@/pages/AdminTelemetriaPage"));
const FontesSincronizacaoPage = lazy(() => import("@/pages/FontesSincronizacaoPage"));
const DLPPoliciesPage = lazy(() => import("@/pages/admin/DLPPoliciesPage"));
const DLPIncidentsPage = lazy(() => import("@/pages/admin/DLPIncidentsPage"));
const DLPRedactionLogPage = lazy(() => import("@/pages/admin/DLPRedactionLogPage"));
const SensitiveKeywordsPage = lazy(() => import("@/pages/admin/SensitiveKeywordsPage"));
const RetentionPoliciesPage = lazy(() => import("@/pages/admin/RetentionPoliciesPage"));
const ComplianceFrameworksPage = lazy(() => import("@/pages/admin/ComplianceFrameworksPage"));
const SsoSettingsPage = lazy(() => import("@/pages/admin/SsoSettingsPage"));
const ScreenCapturePrivacyPage = lazy(() => import("@/pages/admin/ScreenCapturePrivacyPage"));
const BenchmarkingPage = lazy(() => import("@/pages/admin/BenchmarkingPage"));
const ProcessMiningPage = lazy(() => import("@/pages/admin/ProcessMiningPage"));
const IntegrationMiningPage = lazy(() => import("@/pages/admin/IntegrationMiningPage"));
const CoachingNudgesPage = lazy(() => import("@/pages/admin/CoachingNudgesPage"));
const PolicyExemptionsPage = lazy(() => import("@/pages/admin/PolicyExemptionsPage"));
const KeystrokeDetailsPage = lazy(() => import("@/pages/admin/KeystrokeDetailsPage"));
const SIEMPage = lazy(() => import("@/pages/admin/SIEMPage"));
const MitreMappingPage = lazy(() => import("@/pages/admin/MitreMappingPage"));
const DlpFingerprintsPage = lazy(() => import("@/pages/admin/DlpFingerprintsPage"));
const FeatureFlagsPage = lazy(() => import("@/pages/admin/FeatureFlagsPage"));
const AppConfigPage = lazy(() => import("@/pages/admin/AppConfigPage"));
const PlanRequestsPage = lazy(() => import("@/pages/admin/PlanRequestsPage"));
const DsarRequestsPage = lazy(() => import("@/pages/admin/DsarRequestsPage"));
const FinopsPage = lazy(() => import("@/pages/admin/FinopsPage"));
const DisasterRecoveryPage = lazy(() => import("@/pages/admin/DisasterRecoveryPage"));
const ForensicsPage = lazy(() => import("@/pages/admin/ForensicsPage"));
const FocusTimePage = lazy(() => import("@/pages/admin/FocusTimePage"));
const MessageTemplatesPage = lazy(() => import("@/pages/admin/MessageTemplatesPage"));
const RateLimitDashboardPage = lazy(() => import("@/pages/admin/RateLimitDashboardPage"));
const MobileMonitoringPage = lazy(() => import("@/pages/admin/MobileMonitoringPage"));
const MonitoringPoliciesPage = lazy(() => import("@/pages/admin/MonitoringPoliciesPage"));
const ViolationRulesPage = lazy(() => import("@/pages/admin/ViolationRulesPage"));
const UEBADashboardPage = lazy(() => import("@/pages/admin/ueba/UEBADashboardPage"));
const EmployeeRiskProfilePage = lazy(() => import("@/pages/admin/ueba/EmployeeRiskProfilePage"));
const UEBASettingsPage = lazy(() => import("@/pages/admin/ueba/UEBASettingsPage"));
const EdgeFunctionDashboard = lazy(() => import("@/pages/admin/EdgeFunctionDashboard"));
const ChartSimulationPage = lazy(() => import("@/pages/dev/ChartSimulationPage"));
const VerifyReportSimulatorPage = lazy(() => import("@/pages/dev/VerifyReportSimulatorPage"));

const OrgChartPage = lazy(() => import("@/pages/OrgChartPage"));
const AgentOnboardingPage = lazy(() => import("@/pages/AgentOnboardingPage"));
const ApiDocsPage = lazy(() => import("@/pages/ApiDocsPage"));
const VerifyReportPage = lazy(() => import("@/pages/VerifyReportPage"));
const MonitoringPoliciesPublicPage = lazy(() => import("@/pages/MonitoringPoliciesPage"));
const LiveViewPage = lazy(() => import("@/pages/LiveViewPage"));
const LiveViewSimulatorPage = lazy(() => import("@/pages/dev/LiveViewSimulatorPage"));
const DesignSystemPage = lazy(() => import("@/pages/dev/DesignSystemPage"));
const LayoutTableHarnessPage = lazy(() => import("@/pages/dev/LayoutTableHarnessPage"));
const IceDiagnosticsPage = lazy(() => import("@/pages/admin/IceDiagnosticsPage"));
const LiveViewReportPage = lazy(() => import("@/pages/admin/LiveViewReportPage"));
const AcknowledgmentReportPage = lazy(() => import("@/pages/admin/AcknowledgmentReportPage"));
const DisputeMetricsPage = lazy(() => import("@/pages/admin/DisputeMetricsPage"));
const DisputeEscalationAuditPage = lazy(() => import("@/pages/admin/DisputeEscalationAuditPage"));
const IntegrationsHealthPage = lazy(() => import("@/pages/admin/IntegrationsHealthPage"));
const SessionRecordingsPage = lazy(() => import("@/pages/admin/SessionRecordingsPage"));
const FileTransfersPage = lazy(() => import("@/pages/admin/FileTransfersPage"));
const EdrConsolesPage = lazy(() => import("@/pages/admin/EdrConsolesPage"));
const ThreatIntelPage = lazy(() => import("@/pages/admin/ThreatIntelPage"));
const SentimentPage = lazy(() => import("@/pages/admin/SentimentPage"));

// ============================================================
// ROUTE GUARDS
// ============================================================
import { AuthGuard, GuestGuard, AdminGuard, SupervisorGuard, PermissionGuard } from "@/guards";
import { PERMISSIONS } from "@/constants/permissions";
import { PolicyGate } from "@/components/PolicyGate";
import { MFAGuard } from "@/guards/MFAGuard";

const PageLoader = () => <BrandedSplash />;

// ============================================================
// APP ROUTES
// ============================================================
// Links antigos de recuperacao de senha (/auth?mode=forgot e /auth?mode=reset)
// seguem valendo depois que o fluxo passou a morar so em /forgot-password e
// /reset-password. O fragmento (#access_token=...&type=recovery) e preservado.
const AuthLegacyRedirect = () => {
  const { search, hash } = useLocation();
  const mode = new URLSearchParams(search).get("mode");
  if (mode === "forgot") return <Navigate to={ROUTES.FORGOT_PASSWORD} replace />;
  if (mode === "reset") return <Navigate to={`${ROUTES.RESET_PASSWORD}${hash}`} replace />;
  // Sem ?mode= o endereco /auth e o proprio login (GuestGuard + Auth): usar
  // <Navigate to="/auth"> aqui cairia em laco, pois esta rota e a primeira
  // a casar com o mesmo caminho.
  return (
    <GuestGuard>
      <Auth />
    </GuestGuard>
  );
};

export const AppRoutes = () => (
  <RouteErrorBoundary>
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Simuladores de desenvolvimento. Ficam FORA de qualquer guard, entao
            em producao qualquer anonimo abria /dev/chart-simulation,
            /dev/verify-simulator, /dev/live-view-simulator, /dev/design-system e
            /dev/layout-table no dominio real.
            `import.meta.env.DEV` e resolvido no build: no bundle de producao
            estas rotas nao existem, e os tres chunks saem do bundle. */}
        {import.meta.env.DEV && (
          <>
            <Route path="/dev/chart-simulation" element={<ChartSimulationPage />} />
            <Route path="/dev/verify-simulator" element={<VerifyReportSimulatorPage />} />
            <Route path="/dev/live-view-simulator" element={<LiveViewSimulatorPage />} />
            <Route path="/dev/design-system" element={<DesignSystemPage />} />
            <Route path="/dev/layout-table" element={<LayoutTableHarnessPage />} />
          </>
        )}

        {/* Portal PUBLICO de verificacao de relatorio. Estava dentro do bloco
            AuthGuard + MFAGuard, entao o QR impresso no PDF
            (src/utils/violationsPdf.ts:495) levava o auditor externo para
            /auth. A verificacao em si passa pela edge publica `verify-report`,
            porque a tabela e fechada por RLS. */}
        <Route path="/verify-report" element={<VerifyReportPage />} />

        {/* Politica de Monitoramento — PUBLICA de proposito. O PolicyGate linka
            para ca durante o aceite obrigatorio; a versao admin fica sob
            AdminGuard e o RLS de monitoring_settings e so para admin, entao o
            funcionário monitorado nao conseguiria abrir. */}
        <Route path="/monitoring-policies" element={<MonitoringPoliciesPublicPage />} />

        {/* Auth */}
        <Route
          path="/auth"
          element={
            <GuestGuard>
              <Auth />
            </GuestGuard>
          }
        />
        <Route path="/auth" element={<AuthLegacyRedirect />} />
        <Route path={ROUTES.LOGIN} element={<Navigate to="/auth" replace />} />
        <Route path={ROUTES.REGISTER} element={<Navigate to="/auth" replace />} />
        <Route
          path={ROUTES.FORGOT_PASSWORD}
          element={
            <GuestGuard>
              <ForgotPasswordPage />
            </GuestGuard>
          }
        />
        {/* Sem GuestGuard: a sessao de recovery conta como autenticada e o
            GuestGuard mandaria o usuario para /dashboard sem trocar a senha. */}
        <Route path={ROUTES.RESET_PASSWORD} element={<ResetPasswordPage />} />

        {/* Protected */}
        <Route
          element={
            <AuthGuard>
              <MFAGuard>
                {/* O PolicyGate fica DENTRO do AuthGuard: ele depende de
                    auth.uid() e nunca pode rodar para visitante. E fail-open,
                    entao uma falha de consulta libera o acesso em vez de
                    trancar o sistema (o lockout da PR #223). */}
                <PolicyGate>
                  <MainLayout />
                </PolicyGate>
              </MFAGuard>
            </AuthGuard>
          }
        >
          <Route path={ROUTES.HOME} element={<Navigate to={ROUTES.DASHBOARD} replace />} />
          <Route path={ROUTES.DASHBOARD} element={<DashboardPage />} />
          {/* O item "Ajuda" do menu do usuario apontava para /help e a rota nao
              existia: o clique caia no 404. */}
          <Route path={ROUTES.HELP} element={<HelpPage />} />
          <Route path={ROUTES.EMPLOYEES} element={<EmployeesPage />} />
          <Route path={ROUTES.EMPLOYEE_DETAIL} element={<EmployeeDetailPage />} />
          <Route path={ROUTES.EMPLOYEE_CREATE} element={<EmployeeCreatePage />} />
          <Route path={ROUTES.ACTIVITIES} element={<ActivitiesPage />} />
          <Route path="/activities/:id" element={<ActivityDetailPage />} />
          <Route path="/activities/timeline" element={<ActivityTimelinePage />} />
          <Route path={ROUTES.ANALYTICS} element={<AnalyticsPage />} />
          <Route path={ROUTES.ANALYTICS_PRODUCTIVITY} element={<AnalyticsProductivityPage />} />
          <Route path={ROUTES.ANALYTICS_APPLICATIONS} element={<AnalyticsApplicationsPage />} />
          <Route path={ROUTES.ANALYTICS_TRENDS} element={<AnalyticsTrendsPage />} />
          <Route path={ROUTES.REPORTS} element={<ReportsPage />} />
          <Route path="/reports/:id" element={<ReportDetailPage />} />
          <Route path="/reports/custom" element={<CustomReportsPage />} />
          <Route path="/reports/metrics" element={<CustomMetricsPage />} />
          {/* scheduled_reports tem RLS exclusiva de admin; sem o guard a tela
              abria vazia e toda gravacao falhava com violacao de RLS. */}
          <Route
            path="/reports/scheduled"
            element={
              <AdminGuard>
                <ScheduledReportsPage />
              </AdminGuard>
            }
          />
          <Route path={ROUTES.ALERTS} element={<AlertsPage />} />
          <Route path="/alerts/:id" element={<AlertDetailPage />} />
          {/* Consolidado em /admin/violation-rules (PR #404), que tem criar,
              editar, ativar/desativar, excluir e estatisticas. As rotas
              antigas ficam como redirect para nao quebrar link salvo. */}
          <Route path="/alerts/rules" element={<Navigate to="/admin/violation-rules" replace />} />
          <Route
            path="/alerts/rules/new"
            element={<Navigate to="/admin/violation-rules" replace />}
          />
          <Route path="/monitoring" element={<MonitoringPage />} />
          <Route path="/violations" element={<ViolationsPage />} />
          <Route path="/violations/:id" element={<ViolationDetailPage />} />
          <Route path={ROUTES.SETTINGS} element={<SettingsPage />} />
          <Route path={ROUTES.SETTINGS_PROFILE} element={<ProfileSettingsPage />} />
          <Route path={ROUTES.SETTINGS_SECURITY} element={<SecuritySettingsPage />} />
          <Route path={ROUTES.SETTINGS_NOTIFICATIONS} element={<NotificationSettingsPage />} />
          <Route path={ROUTES.SETTINGS_INTEGRATIONS} element={<IntegrationSettingsPage />} />
          <Route path={ROUTES.SETTINGS_BILLING} element={<BillingSettingsPage />} />
          <Route path={ROUTES.SETTINGS_API} element={<ApiKeysPage />} />
          <Route
            path={ROUTES.ADMIN_USERS}
            element={
              <AdminGuard>
                <UsersPage />
              </AdminGuard>
            }
          />
          <Route
            path={ROUTES.ADMIN_ROLES}
            element={
              <PermissionGuard permission={PERMISSIONS.ADMIN_ROLES}>
                <RolesPage />
              </PermissionGuard>
            }
          />
          <Route
            path={ROUTES.ADMIN_TEAMS}
            element={
              <PermissionGuard permission={PERMISSIONS.TEAMS_VIEW}>
                <TeamsPage />
              </PermissionGuard>
            }
          />
          <Route path={ROUTES.TEAM_DETAIL} element={<TeamDetailPage />} />
          <Route path={ROUTES.ADMIN_DEPARTMENTS} element={<DepartmentsPage />} />
          <Route path={ROUTES.DEPARTMENT_DETAIL} element={<DepartmentDetailPage />} />
          {/* Audit nao tem permissao propria no seed; exige admin como as demais telas de auditoria. */}
          <Route
            path={ROUTES.ADMIN_AUDIT}
            element={
              <AdminGuard>
                <AuditLogPage />
              </AdminGuard>
            }
          />
          <Route
            path={ROUTES.ADMIN_SECURITY}
            element={
              <AdminGuard>
                <AdminSecurityPage />
              </AdminGuard>
            }
          />
          {/* Subrotas de usuarios: /admin/users/invite e /admin/users/:id cobrem os
              links que UsersPage ja usava (/users/invite e /users/:id) e que nao
              existiam em nenhum lugar - davam 404. */}
          <Route
            path={ROUTES.ADMIN_USER_INVITE}
            element={
              <AdminGuard>
                <InviteUserPage />
              </AdminGuard>
            }
          />
          <Route
            path={ROUTES.ADMIN_USER_DETAIL}
            element={
              <AdminGuard>
                <UserDetailPage />
              </AdminGuard>
            }
          />
          <Route path="/devices" element={<DevicesPage />} />
          <Route path={ROUTES.SCREENSHOTS} element={<ScreenshotsPage />} />
          <Route path="/screenshots/:id" element={<ScreenshotDetailPage />} />
          <Route path="/integrations" element={<IntegrationsPage />} />
          <Route path="/integrations/webhooks" element={<WebhooksPage />} />
          <Route path="/integrations/whatsapp" element={<WhatsAppIntegrationPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route
            path="/geofencing"
            element={
              <SupervisorGuard>
                <GeofencingPage />
              </SupervisorGuard>
            }
          />
          <Route
            path="/geofencing/alerts"
            element={
              <SupervisorGuard>
                <GeofenceViolationsPage />
              </SupervisorGuard>
            }
          />
          <Route path="/work-schedules" element={<WorkSchedulesPage />} />
          <Route path="/compliance" element={<CompliancePage />} />
          <Route path="/ai-analysis" element={<AIAnalysisPage />} />
          <Route path={ROUTES.AI_RECOMMENDATIONS} element={<SmartRecommendationsPage />} />
          <Route path={ROUTES.AI_TRENDS} element={<TrendForecastPage />} />
          <Route path="/gamification" element={<GamificationPage />} />
          <Route path="/internet-access" element={<InternetAccessPage />} />
          <Route path="/time-clock" element={<TimeClockPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/timesheets" element={<TimesheetsPage />} />
          <Route path="/attendance" element={<AttendancePage />} />
          <Route path="/hours-tracking" element={<HoursTrackingPage />} />
          <Route
            path="/admin/telemetria"
            element={
              <AdminGuard>
                <AdminTelemetriaPage />
              </AdminGuard>
            }
          />
          <Route
            path={ROUTES.ADMIN_FONTES_SINCRONIZACAO}
            element={
              <AdminGuard>
                <FontesSincronizacaoPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/dlp/policies"
            element={
              <AdminGuard>
                <DLPPoliciesPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/dlp/incidents"
            element={
              <AdminGuard>
                <DLPIncidentsPage />
              </AdminGuard>
            }
          />
          {/* dlp_redaction_log e append-only, escrita pela edge dlp-incident-report
              com service role; a policy de SELECT so libera admin da empresa. */}
          <Route
            path="/admin/dlp/redactions"
            element={
              <AdminGuard>
                <DLPRedactionLogPage />
              </AdminGuard>
            }
          />
          {/* sensitive_keywords so aceita escrita de admin por RLS e alimenta
              o scan de texto do ocr-screenshot. */}
          <Route
            path="/admin/dlp/keywords"
            element={
              <AdminGuard>
                <SensitiveKeywordsPage />
              </AdminGuard>
            }
          />
          {/* data_retention_policies e lida por upload-recording-chunk e
              expire-recordings; liberar a tela so para admin acompanha o RLS
              ("retention_admin_write"). */}
          <Route
            path="/admin/retention"
            element={
              <AdminGuard>
                <RetentionPoliciesPage />
              </AdminGuard>
            }
          />
          {/* compliance_frameworks/compliance_controls sao catalogo global
              (leitura authenticated) e compliance_evidence e por empresa
              ("compliance_evidence_admin_write"); a tela e de admin. */}
          <Route
            path="/admin/compliance-frameworks"
            element={
              <AdminGuard>
                <ComplianceFrameworksPage />
              </AdminGuard>
            }
          />
          {/* sso_identity_providers, scim_tokens e sso_group_role_mappings
              estao atras de has_role(admin) + user_in_company; a tela e de admin. */}
          <Route
            path="/admin/sso"
            element={
              <AdminGuard>
                <SsoSettingsPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/finops"
            element={
              <AdminGuard>
                <FinopsPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/disaster-recovery"
            element={
              <AdminGuard>
                <DisasterRecoveryPage />
              </AdminGuard>
            }
          />
          <Route
            path={ROUTES.ADMIN_FORENSICS}
            element={
              <AdminGuard>
                <ForensicsPage />
              </AdminGuard>
            }
          />
          <Route
            path={ROUTES.ADMIN_FOCUS_TIME}
            element={
              <AdminGuard>
                <FocusTimePage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/screen-capture-privacy"
            element={
              <AdminGuard>
                <ScreenCapturePrivacyPage />
              </AdminGuard>
            }
          />{" "}
          {/* benchmark_settings e lida por user_in_company e escrita por admin
              da propria empresa; as RPCs benchmark_* filtram por p_company_id. */}
          <Route
            path={ROUTES.ADMIN_BENCHMARKING}
            element={
              <AdminGuard>
                <BenchmarkingPage />
              </AdminGuard>
            }
          />
          {/* process_mining_settings: leitura por user_in_company, escrita admin
              da empresa; as RPCs process_* filtram por p_company_id. */}
          <Route
            path={ROUTES.ADMIN_PROCESS_MINING}
            element={
              <AdminGuard>
                <ProcessMiningPage />
              </AdminGuard>
            }
          />
          {/* collaboration_events/_connectors/_settings: leitura por
              user_in_company (RLS), escrita admin da empresa; as RPCs
              collaboration_* filtram por p_company_id. */}
          <Route
            path={ROUTES.ADMIN_INTEGRATION_MINING}
            element={
              <AdminGuard>
                <IntegrationMiningPage />
              </AdminGuard>
            }
          />
          {/* coaching_nudges tem RLS por empresa (user_in_company); marcar como
              tratado exige admin/manager, por isso a rota fica sob AdminGuard. */}
          <Route
            path={ROUTES.ADMIN_COACHING}
            element={
              <AdminGuard>
                <CoachingNudgesPage />
              </AdminGuard>
            }
          />
          {/* Sentimento: as RPCs collaboration_sentiment* sao SECURITY DEFINER
              filtradas por p_company_id, e so `authenticated` executa (anon
              revogado). Nao ha texto de conversa: le metadado estruturado. */}
          <Route
            path={ROUTES.ADMIN_SENTIMENT}
            element={
              <AdminGuard>
                <SentimentPage />
              </AdminGuard>
            }
          />
          {/* threat_intel_settings guarda o alias/descricao da collection TAXII
              por empresa; leitura por user_in_company (RLS), escrita admin. */}
          <Route
            path={ROUTES.ADMIN_THREAT_INTEL}
            element={
              <AdminGuard>
                <ThreatIntelPage />
              </AdminGuard>
            }
          />
          {/* edr_consoles/_deteccoes/_acoes: leitura por user_in_company (RLS),
              escrita admin da empresa; edr_resumo agrega por periodo. */}
          <Route
            path="/admin/edr"
            element={
              <AdminGuard>
                <EdrConsolesPage />
              </AdminGuard>
            }
          />
          {/* policy_exemptions e lida pela RPC my_policy_acknowledgment_status
              (is_exempt alimenta o PolicyGate); a escrita e admin-only por RLS. */}
          <Route
            path="/admin/policy-exemptions"
            element={
              <AdminGuard>
                <PolicyExemptionsPage />
              </AdminGuard>
            }
          />
          {/* keystroke_details tem RLS admin-only (SELECT/INSERT) e guarda uma
              linha por tecla; o detalhe nao existia em nenhuma tela. */}
          <Route
            path="/admin/keystrokes"
            element={
              <AdminGuard>
                <KeystrokeDetailsPage />
              </AdminGuard>
            }
          />
          {/* siem_connectors aceita escrita admin por RLS e os triggers de
              enqueue_siem_event (ADR-008) alimentam a fila por conector. */}
          <Route
            path="/admin/siem"
            element={
              <AdminGuard>
                <SIEMPage />
              </AdminGuard>
            }
          />
          {/* incident_mitre_mapping aceita escrita admin por RLS e referencia o
              catalogo seedado em mitre_techniques; nenhuma tela classificava
              incidente por tecnica antes. */}
          <Route
            path="/admin/mitre"
            element={
              <AdminGuard>
                <MitreMappingPage />
              </AdminGuard>
            }
          />
          {/* dlp_fingerprints guarda apenas hashes SHA-256 dos chunks, escrita
              admin por RLS; a tela gera os hashes no navegador. */}
          <Route
            path="/admin/dlp/fingerprints"
            element={
              <AdminGuard>
                <DlpFingerprintsPage />
              </AdminGuard>
            }
          />
          {/* feature_flags tem RLS admin para escrita e leitura por empresa;
              nenhuma tela lia a tabela antes. */}
          <Route
            path="/admin/feature-flags"
            element={
              <AdminGuard>
                <FeatureFlagsPage />
              </AdminGuard>
            }
          />
          {/* app_config guarda uma linha por tenant com modo de manutencao,
              limites e tema; leitura e escrita so de admin por RLS. */}
          <Route
            path="/admin/app-config"
            element={
              <AdminGuard>
                <AppConfigPage />
              </AdminGuard>
            }
          />
          {/* plan_change_requests guarda os pedidos de plano feitos em
              /settings/billing; a triagem (contato/aprovar/recusar) e do admin. */}
          {/* Pedidos do titular (LGPD art. 18): o titular abre em /compliance e a
              triagem, com prazo legal de 15 dias, e do admin aqui. */}
          <Route
            path="/admin/dsar"
            element={
              <AdminGuard>
                <DsarRequestsPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/plan-requests"
            element={
              <AdminGuard>
                <PlanRequestsPage />
              </AdminGuard>
            }
          />
          {/* message_templates so aceita escrita de admin por RLS e alimenta
              o sync-whatsapp-templates. */}
          <Route
            path="/admin/message-templates"
            element={
              <AdminGuard>
                <MessageTemplatesPage />
              </AdminGuard>
            }
          />
          {/* rate_limit_settings e rate_limit_logs sao admin-only por RLS. */}
          <Route
            path="/admin/rate-limits"
            element={
              <AdminGuard>
                <RateLimitDashboardPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/mobile-monitoring"
            element={
              <AdminGuard>
                <MobileMonitoringPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/monitoring-policies"
            element={
              <AdminGuard>
                <MonitoringPoliciesPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/violation-rules"
            element={
              <AdminGuard>
                <ViolationRulesPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/ueba"
            element={
              <AdminGuard>
                <UEBADashboardPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/ueba/settings"
            element={
              <AdminGuard>
                <UEBASettingsPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/ueba/:employeeId"
            element={
              <AdminGuard>
                <EmployeeRiskProfilePage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/edge-functions"
            element={
              <AdminGuard>
                <EdgeFunctionDashboard />
              </AdminGuard>
            }
          />
          <Route path="/organization/chart" element={<OrgChartPage />} />
          <Route path="/docs/api" element={<ApiDocsPage />} />
          <Route
            path="/agents/onboarding"
            element={
              <AdminGuard>
                <AgentOnboardingPage />
              </AdminGuard>
            }
          />
          <Route
            path="/agents/:agentId/live"
            element={
              <AdminGuard>
                <LiveViewPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/ice-diagnostics"
            element={
              <AdminGuard>
                <IceDiagnosticsPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/live-view-report"
            element={
              <AdminGuard>
                <LiveViewReportPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/acknowledgment-report"
            element={
              <AdminGuard>
                <AcknowledgmentReportPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/dispute-metrics"
            element={
              <AdminGuard>
                <DisputeMetricsPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/dispute-escalation-audit"
            element={
              <AdminGuard>
                <DisputeEscalationAuditPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/integrations-health"
            element={
              <AdminGuard>
                <IntegrationsHealthPage />
              </AdminGuard>
            }
          />
          <Route
            path="/admin/session-recordings"
            element={
              <SupervisorGuard>
                <SessionRecordingsPage />
              </SupervisorGuard>
            }
          />
          <Route
            path="/admin/file-transfers"
            element={
              <SupervisorGuard>
                <FileTransfersPage />
              </SupervisorGuard>
            }
          />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  </RouteErrorBoundary>
);
