// E049: IP bloqueado pelo painel de seguranca barra as edges externas de
// escrita; erro da RPC nao derruba a coleta (falha aberta, igual ao ipGuard).
//
// A resposta 403 e o helper exportado por cada edge (o handler real depende de
// rede e service_role). O ipBloqueado e o ipDaRequisicao sao os mesmos do
// _shared/ipGuard.ts usado em producao.
import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { ipBloqueado, ipDaRequisicao, type ClienteRpc } from "./ipGuard.ts";
import { respostaIpBloqueado as upload } from "../upload-recording-chunk/index.ts";
import { respostaIpBloqueado as fileTransfer } from "../ingest-file-transfer/index.ts";
import { respostaIpBloqueado as collab } from "../ingest-collaboration-event/index.ts";

function cliente(listas: { bloqueio?: unknown; whitelist?: unknown; erroBloqueio?: boolean; erroWhitelist?: boolean }): ClienteRpc {
  return {
    rpc(nome: string) {
      if (nome === "is_ip_blocked") {
        if (listas.erroBloqueio) return { data: null, error: { message: "rpc indisponivel" } };
        return { data: listas.bloqueio ?? false, error: null };
      }
      if (listas.erroWhitelist) return { data: null, error: { message: "whitelist indisponivel" } };
      return { data: listas.whitelist ?? false, error: null };
    },
  };
}

function reqComIp(ip: string) {
  return new Request("https://edge.test/x", {
    method: "POST",
    headers: { "cf-connecting-ip": ip },
  });
}

for (const [nome, helper] of [
  ["upload-recording-chunk", upload],
  ["ingest-file-transfer", fileTransfer],
  ["ingest-collaboration-event", collab],
] as const) {
  Deno.test(`E049 ${nome}: IP bloqueado devolve 403 IP_BLOCKED`, async () => {
    const r = helper();
    assertEquals(r.status, 403);
    assertEquals(await r.json(), { error: "IP blocked", code: "IP_BLOCKED" });
  });

  Deno.test(`E049 ${nome}: bloqueio fica decidido pelo ipBloqueado com o IP do gateway`, async () => {
    const req = reqComIp("203.0.113.7");
    const bloqueado = await ipBloqueado(cliente({ bloqueio: true }), ipDaRequisicao(req));
    assertEquals(bloqueado, true);
    // IP fora da lista e erro da RPC seguem (nao chamam a resposta 403).
    assertEquals(await ipBloqueado(cliente({ bloqueio: false }), ipDaRequisicao(req)), false);
    assertEquals(
      await ipBloqueado(cliente({ erroBloqueio: true }), ipDaRequisicao(req)),
      false
    );
  });
}
