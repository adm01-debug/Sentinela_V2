import { useState, useCallback, useEffect, useRef } from "react";

export function useWorker<T, R>(workerFn: (data: T) => R) {
  const [result, setResult] = useState<R | null>(null);
  const [loading, setLoading] = useState(false);
  const workerRef = useRef<Worker | null>(null);

  useEffect(() => {
    const blob = new Blob([`onmessage=e=>postMessage((${workerFn.toString()})(e.data))`], {
      type: "text/javascript",
    });
    workerRef.current = new Worker(URL.createObjectURL(blob));
    workerRef.current.onmessage = (e: MessageEvent<R>) => {
      setResult(e.data);
      setLoading(false);
    };
    // Sem isto, Worker bloqueado por CSP ou excecao dentro dele deixam loading
    // preso em true para sempre: a UI fica no spinner e nada avisa o usuario.
    workerRef.current.onerror = () => {
      setLoading(false);
    };
    workerRef.current.onmessageerror = () => {
      setLoading(false);
    };
    return () => workerRef.current?.terminate();
  }, [workerFn]);

  const run = useCallback((data: T) => {
    setLoading(true);
    workerRef.current?.postMessage(data);
  }, []);

  return { result, loading, run };
}
