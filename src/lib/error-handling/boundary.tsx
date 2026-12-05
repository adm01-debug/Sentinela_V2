import { Component, ErrorInfo, ReactNode } from "react";
import { handleError } from "./handler";
import { logger } from "@/lib/logger";
interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, info: ErrorInfo) => void;
  onReset?: () => void;
}
interface State {
  hasError: boolean;
  error: Error | null;
}
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };
  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    logger.error("[ErrorBoundary] Caught error:", error.message, error.stack);
    logger.error("[ErrorBoundary] Component stack:", info.componentStack);
    handleError(error);
    this.props.onError?.(error, info);
  }
  handleReset = () => {
    this.setState({ hasError: false, error: null });
    this.props.onReset?.();
  };
  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <div
            role="alert"
            className="flex min-h-[60vh] flex-col items-center justify-center gap-4 p-6 text-center"
          >
            <h2 className="text-lg font-semibold">Algo deu errado</h2>
            <p className="text-muted-foreground text-sm">
              Ocorreu um erro inesperado. Tente novamente; se persistir, recarregue a página.
            </p>
            {import.meta.env.DEV && this.state.error && (
              <pre className="bg-muted text-muted-foreground max-h-40 overflow-auto rounded-lg p-3 text-left text-xs">
                {this.state.error.message}
              </pre>
            )}
            <button
              onClick={this.handleReset}
              className="bg-primary text-primary-foreground rounded-md px-4 py-2 text-sm font-medium"
            >
              Tentar novamente
            </button>
          </div>
        )
      );
    }
    return this.props.children;
  }
}
