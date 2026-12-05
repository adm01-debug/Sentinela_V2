import { useCallback, useRef } from "react";

export function useWorkerFn<T, R>(fn: (input: T) => R) {
  const workerRef = useRef<Worker | null>(null);

  const execute = useCallback(
    (input: T): Promise<R> => {
      return new Promise((resolve, reject) => {
        const blob = new Blob([`onmessage=e=>postMessage((${fn.toString()})(e.data))`], {
          type: "text/javascript",
        });
        const url = URL.createObjectURL(blob);
        try {
          workerRef.current = new Worker(url);
        } catch (err) {
          URL.revokeObjectURL(url);
          reject(err);
          return;
        }
        // Sem rejeicao no erro, a Promise fica pendurada para sempre quando o
        // Worker nao sobe (CSP) ou lanca dentro da funcao serializada.
        workerRef.current.onmessage = (e: MessageEvent<R>) => {
          resolve(e.data);
          workerRef.current?.terminate();
        };
        workerRef.current.onerror = (e) => {
          URL.revokeObjectURL(url);
          reject(new Error(e.message || "Worker falhou"));
        };
        workerRef.current.onmessageerror = () => {
          URL.revokeObjectURL(url);
          reject(new Error("Worker: mensagem ilegivel"));
        };
        workerRef.current.postMessage(input);
      });
    },
    [fn]
  );

  return { execute };
}
