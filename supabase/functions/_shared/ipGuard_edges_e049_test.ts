import { assertStringIncludes } from "jsr:@std/assert@1";

const raiz = new URL("../", import.meta.url);
const edges = [
  "upload-recording-chunk",
  "ingest-file-transfer",
  "ingest-collaboration-event",
];

for (const edge of edges) {
  Deno.test(`${edge}: chama ipBloqueado antes de autenticar e devolve 403 IP_BLOCKED`, async () => {
    const src = await Deno.readTextFile(new URL(`${edge}/index.ts`, raiz));
    assertStringIncludes(src, 'import { ipBloqueado, ipDaRequisicao } from "../_shared/ipGuard.ts";');
    const posGuard = src.indexOf("if (await ipBloqueado(supabase, ipDaRequisicao(req)))");
    const posAuth = src.search(/\/\/ 1\. Autentica|const token = req\.headers\.get\("x-connector-token"\)/);
    if (posGuard < 0) throw new Error("guarda ausente");
    if (posAuth < 0 || posGuard > posAuth) throw new Error("guarda depois da autenticacao");
    assertStringIncludes(src, 'return json({ error: "IP blocked", code: "IP_BLOCKED" }, 403);');
    assertStringIncludes(src, "catch (erroIp)");
  });
}
