import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Shield,
  Loader2,
  Eye,
  EyeOff,
  AlertTriangle,
  Lock,
  Mail,
  User,
  Building2,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthPage } from "@/hooks/useAuthPage";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { PasswordStrengthChecker } from "@/components/auth/PasswordStrengthChecker";
import { SsoLoginButton } from "@/components/auth/SsoLoginButton";
import { lovable } from "@/integrations/lovable/index";

const features = [
  {
    icon: Shield,
    title: "Monitoramento da equipe",
    description: "Atividade registrada pelo agente instalado",
  },
  { icon: Lock, title: "Segurança Avançada", description: "Conexão cifrada e acesso por perfil" },
  {
    icon: CheckCircle2,
    title: "Conformidade LGPD",
    description: "LGPD: política de monitoramento aberta para consulta",
  },
];

const AuthContent = React.memo(function AuthContent() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [showPassword, setShowPassword] = React.useState(false);
  const [validationErrors, setValidationErrors] = React.useState<string[]>([]);
  const [, setPasswordIsValid] = React.useState(false);
  const [passwordIsLeaked, setPasswordIsLeaked] = React.useState(false);

  const {
    mode,
    email,
    password,
    name,
    company,
    setMode,
    setEmail,
    setPassword,
    setName,
    setCompany,
    handleLogin,
    handleRegister,
    handleForgot,
    handleReset,
    isLoading,
  } = useAuthPage();

  useEffect(() => {
    if (isAuthenticated && !authLoading) {
      navigate("/dashboard", { replace: true });
    }
  }, [isAuthenticated, authLoading, navigate]);

  const validateInputs = (): boolean => {
    const errors: string[] = [];

    if (mode !== "reset") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!email.trim()) {
        errors.push("Email é obrigatório");
      } else if (!emailRegex.test(email)) {
        errors.push("Email inválido");
      } else if (email.length > 255) {
        errors.push("Email muito longo (máx. 255 caracteres)");
      }
    }

    if (mode === "login" || mode === "register" || mode === "reset") {
      if (!password) {
        errors.push("Senha é obrigatória");
      } else if (mode !== "login") {
        if (password.length < 8) errors.push("Senha deve ter no mínimo 8 caracteres");
        if (!/[A-Z]/.test(password)) errors.push("Senha deve conter letra maiúscula");
        if (!/[a-z]/.test(password)) errors.push("Senha deve conter letra minúscula");
        if (!/[0-9]/.test(password)) errors.push("Senha deve conter número");
        if (!/[^a-zA-Z0-9]/.test(password)) errors.push("Senha deve conter caractere especial");
        if (passwordIsLeaked) errors.push("Esta senha foi encontrada em vazamentos de dados");
      }
    }

    if (mode === "register") {
      if (!name.trim()) errors.push("Nome é obrigatório");
      else if (name.length > 100) errors.push("Nome muito longo (máx. 100 caracteres)");
    }

    setValidationErrors(errors);
    return errors.length === 0;
  };

  const getTitle = () => {
    switch (mode) {
      case "login":
        return "Bem-vindo de volta";
      case "register":
        return "Crie sua conta";
      case "forgot":
        return "Recuperar senha";
      default:
        return "Nova senha";
    }
  };

  const getDescription = () => {
    switch (mode) {
      case "login":
        return "Entre para acessar seu painel de controle";
      case "register":
        return "Comece a monitorar sua equipe em minutos";
      case "forgot":
        return "Enviaremos um link para seu email";
      default:
        return "Defina sua nova senha segura";
    }
  };

  const getButtonText = () => {
    switch (mode) {
      case "login":
        return "Entrar";
      case "register":
        return "Criar conta";
      case "forgot":
        return "Enviar link";
      default:
        return "Redefinir senha";
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateInputs()) return;

    switch (mode) {
      case "login":
        return handleLogin();
      case "register":
        return handleRegister();
      case "forgot":
        return handleForgot();
      default:
        return handleReset();
    }
  };

  if (authLoading) {
    return (
      <div className="bg-background flex min-h-screen items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-4"
        >
          <div className="relative">
            <div className="bg-primary/20 absolute inset-0 rounded-full blur-xl" />
            <Shield className="text-primary z-dropdown relative h-12 w-12" />
          </div>
          <Loader2 className="text-primary h-6 w-6 animate-spin" />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      {/* Left Panel - Branding */}
      <div className="relative hidden overflow-hidden lg:flex lg:w-1/2 xl:w-[55%]">
        {/* Background with gradient mesh */}
        <div className="from-primary via-primary/90 to-accent absolute inset-0 bg-gradient-to-br" />
        <div className="bg-gradient-mesh absolute inset-0 opacity-50" />

        {/* Animated orbs */}
        <motion.div
          className="absolute top-20 left-20 h-72 w-72 rounded-full bg-white/10 blur-3xl"
          animate={{
            x: [0, 30, 0],
            y: [0, -20, 0],
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="bg-accent/20 absolute right-20 bottom-20 h-96 w-96 rounded-full blur-3xl"
          animate={{
            x: [0, -20, 0],
            y: [0, 30, 0],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Grid pattern overlay */}
        <div className="grid-pattern absolute inset-0 opacity-10" />

        {/* Content */}
        <div className="z-dropdown relative flex min-h-full w-full flex-col justify-center gap-10 p-12 xl:p-16">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3"
          >
            <div className="rounded-xl border border-white/20 bg-white/10 p-2.5 backdrop-blur-sm">
              <Shield className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">Sentinela</h1>
              <p className="text-sm text-white/60">Monitoramento Inteligente</p>
            </div>
          </motion.div>

          {/* Main headline */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-6"
          >
            <h2 className="text-4xl leading-tight font-bold text-white xl:text-5xl">
              Monitore sua equipe com
              <span className="block text-white/90">inteligência e segurança</span>
            </h2>
            <p className="max-w-md text-lg text-white/70">
              Aumente a produtividade e mantenha a conformidade com nossa plataforma completa de
              monitoramento corporativo.
            </p>
          </motion.div>

          {/* Features */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="grid gap-4"
          >
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + index * 0.1 }}
                className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm transition-colors hover:bg-white/10"
              >
                <div className="rounded-lg bg-white/10 p-2">
                  <feature.icon className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">{feature.title}</h3>
                  <p className="text-sm text-white/60">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="bg-background flex flex-1 items-center justify-center p-6 sm:p-8 lg:p-12">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-full max-w-md space-y-8"
        >
          {/* Mobile Logo */}
          <div className="mb-8 flex items-center justify-center gap-3 lg:hidden">
            <div className="bg-primary/10 rounded-xl p-2.5">
              <Shield className="text-primary h-8 w-8" />
            </div>
            <div>
              <h1 className="text-foreground text-2xl font-bold tracking-tight">Sentinela</h1>
              <p className="text-muted-foreground text-sm">Monitoramento Inteligente</p>
            </div>
          </div>

          {/* Header */}
          <div className="text-center lg:text-left">
            <AnimatePresence mode="wait">
              <motion.div
                key={mode}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <h2 className="text-foreground text-2xl font-bold sm:text-3xl">{getTitle()}</h2>
                <p className="text-muted-foreground mt-2">{getDescription()}</p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {validationErrors.length > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
              >
                <Alert variant="destructive" className="border-destructive/50 bg-destructive/10">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <ul className="list-inside list-disc space-y-1 text-sm">
                      {validationErrors.map((error, i) => (
                        <li key={i}>{error}</li>
                      ))}
                    </ul>
                  </AlertDescription>
                </Alert>
              </motion.div>
            )}

            <motion.div
              key={mode}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              {mode === "register" && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-sm font-medium">
                      Nome completo
                    </Label>
                    <div className="relative">
                      <User className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                      <Input
                        id="name"
                        value={name}
                        onChange={(e) => setName(e.target.value.slice(0, 100))}
                        placeholder="Seu nome"
                        autoComplete="name"
                        maxLength={100}
                        className="bg-muted/50 border-muted-foreground/20 focus:border-primary h-12 pl-10"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="company" className="text-sm font-medium">
                      Empresa
                    </Label>
                    <div className="relative">
                      <Building2 className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                      <Input
                        id="company"
                        value={company}
                        onChange={(e) => setCompany(e.target.value.slice(0, 100))}
                        placeholder="Nome da empresa"
                        autoComplete="organization"
                        maxLength={100}
                        className="bg-muted/50 border-muted-foreground/20 focus:border-primary h-12 pl-10"
                      />
                    </div>
                  </div>
                </>
              )}

              {mode !== "reset" && (
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium">
                    Email
                  </Label>
                  <div className="relative">
                    <Mail className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value.toLowerCase().trim().slice(0, 255))}
                      placeholder="seu@email.com"
                      autoComplete="email"
                      maxLength={255}
                      required
                      className="bg-muted/50 border-muted-foreground/20 focus:border-primary h-12 pl-10"
                    />
                  </div>
                </div>
              )}

              {(mode === "login" || mode === "register" || mode === "reset") && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password" className="text-sm font-medium">
                      Senha
                    </Label>
                    {mode === "login" && (
                      <button
                        type="button"
                        onClick={() => {
                          setMode("forgot");
                          setValidationErrors([]);
                        }}
                        className="text-primary hover:text-primary-hover text-sm transition-colors"
                      >
                        Esqueceu a senha?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      autoComplete={mode === "login" ? "current-password" : "new-password"}
                      className="bg-muted/50 border-muted-foreground/20 focus:border-primary h-12 pr-10 pl-10"
                      required
                    />
                    <button
                      type="button"
                      className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2 transition-colors"
                      aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                      aria-pressed={showPassword}
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {(mode === "register" || mode === "reset") && (
                    <PasswordStrengthChecker
                      password={password}
                      checkLeaked={true}
                      onStrengthChange={(isValid) => setPasswordIsValid(isValid)}
                      onLeakedCheck={(isLeaked) => setPasswordIsLeaked(isLeaked)}
                    />
                  )}
                </div>
              )}
            </motion.div>

            <Button
              size="icon"
              type="submit"
              className="bg-primary text-primary-foreground hover:bg-primary/90 group w-full text-base font-semibold transition-colors"
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  {getButtonText()}
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </>
              )}
            </Button>

            {(mode === "login" || mode === "register") && (
              <>
                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <span className="border-muted-foreground/20 w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background text-muted-foreground px-2">
                      ou continue com
                    </span>
                  </div>
                </div>

                <Button
                  size="default"
                  type="button"
                  variant="outline"
                  className="border-muted-foreground/20 hover:bg-muted/50 w-full text-base font-medium"
                  onClick={async () => {
                    const { error } = await lovable.auth.signInWithOAuth("google", {
                      redirect_uri: window.location.origin,
                    });
                    if (error) {
                      setValidationErrors([
                        (error as Error).message || "Erro ao entrar com Google",
                      ]);
                    }
                  }}
                >
                  <svg className="mr-2 h-5 w-5" viewBox="0 0 24 24">
                    <path
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                      fill="#4285F4"
                    />
                    <path
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      fill="#34A853"
                    />
                    <path
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      fill="#EA4335"
                    />
                  </svg>
                  Entrar com Google
                </Button>

                {mode === "login" && <SsoLoginButton />}
              </>
            )}
          </form>

          <div className="space-y-3 text-center">
            {mode === "login" && (
              <p className="text-muted-foreground">
                Não tem uma conta?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("register");
                    setValidationErrors([]);
                  }}
                  className="text-primary hover:text-primary-hover font-medium transition-colors"
                >
                  Criar conta grátis
                </button>
              </p>
            )}
            {mode !== "login" && (
              <p className="text-muted-foreground">
                Já tem uma conta?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setValidationErrors([]);
                  }}
                  className="text-primary hover:text-primary-hover font-medium transition-colors"
                >
                  Entrar
                </button>
              </p>
            )}
          </div>

          {/* Trust badges */}
          <div className="border-border border-t pt-6">
            <div className="text-muted-foreground flex items-center justify-center gap-6">
              <div className="flex items-center gap-2 text-sm">
                <Lock className="h-4 w-4" />
                <span>SSL Seguro</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Shield className="h-4 w-4" />
                <span>LGPD</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
});

export default function Auth() {
  return <AuthContent />;
}
