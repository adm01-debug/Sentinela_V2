/**
 * @deprecated Use `@/lib/error-handling` (ou `@/components/layout/RouteErrorBoundary`
 * dentro de rotas). Este arquivo era uma segunda implementacao que so registrava o
 * erro em desenvolvimento e nao chamava `handleError`; agora reexporta o
 * ErrorBoundary canonico de `@/lib/error-handling/boundary`, que aceita as mesmas
 * props (`fallback`, `onReset`) e ainda `onError`.
 */
export { ErrorBoundary } from "@/lib/error-handling/boundary";
