import { useState, useCallback, useEffect, useRef } from "react";

interface Alert {
  id: string;
  type: "success" | "error" | "warning" | "info";
  message: string;
  duration?: number;
}

export function useAlert() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  // Sem guardar os timers, um alerta agendado sobrevivia ao desmonte do
  // componente e chamava setState em componente morto.
  const timers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  useEffect(() => {
    const pendentes = timers.current;
    return () => {
      pendentes.forEach((timer) => clearTimeout(timer));
      pendentes.clear();
    };
  }, []);

  const dismiss = useCallback((id: string) => {
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
    setAlerts(prev => prev.filter(a => a.id !== id));
  }, []);

  const show = useCallback((type: Alert["type"], message: string, duration = 5000) => {
    const id = crypto.randomUUID();
    const alert: Alert = { id, type, message, duration };
    setAlerts(prev => [...prev, alert]);

    if (duration > 0) {
      timers.current.set(id, setTimeout(() => dismiss(id), duration));
    }
    return id;
  }, [dismiss]);

  const success = useCallback((msg: string, d?: number) => show("success", msg, d), [show]);
  const error = useCallback((msg: string, d?: number) => show("error", msg, d), [show]);
  const warning = useCallback((msg: string, d?: number) => show("warning", msg, d), [show]);
  const info = useCallback((msg: string, d?: number) => show("info", msg, d), [show]);

  return { alerts, show, dismiss, success, error, warning, info };
}
