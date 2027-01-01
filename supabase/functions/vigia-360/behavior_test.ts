import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";

const importMap = Deno.env.get("DENO_TEST_IMPORT_MAP") === "vigia-360";
if (importMap) {
  (globalThis as Record<string, unknown>).__vigia360SemServir = true;
}
const edge = importMap ? await import("./index.ts") : { julgarVigilia: null };
const ignore = !importMap;

const AGORA = new Date("2027-01-02T12:00:00.000Z");

function h(horasAtras: number): string {
  return new Date(AGORA.getTime() - horasAtras * 3_600_000).toISOString();
}

function leiturasACada(quantidade: number): Array<{
  lido_em: string;
  ok: boolean;
  consumidor: string;
  erro: string | null;
}> {
  return Array.from({ length: quantidade }, (_, i) => ({
    lido_em: h(quantidade - i),
    ok: true,
    consumidor: "promo-360",
    erro: null,
  }));
}

Deno.test("1 dia de leituras boas aprova a vigilia", () => {
  if (ignore) return;
  const p = edge.julgarVigilia!(leiturasACada(25), AGORA);
  assertEquals(p.leituras, 25);
  assertEquals(p.aprovado_1_dia, true);
  assertEquals(p.motivo, null);
  assertEquals(p.consumidores, ["promo-360"]);
  assertEquals(p.pausas.length, 0);
});

Deno.test("menos de 1 dia de leitura nao aprova", () => {
  if (ignore) return;
  const p = edge.julgarVigilia!(leiturasACada(12), AGORA);
  assertEquals(p.aprovado_1_dia, false);
  assertEquals(p.motivo, "vigilia_curta");
});

Deno.test("porta aberta e ninguem chamando tambem reprova", () => {
  if (ignore) return;
  assertEquals(edge.julgarVigilia!([], AGORA).motivo, "sem_leitura_nenhuma");
  const parada = edge.julgarVigilia!(
    [
      { lido_em: h(30), ok: true },
      { lido_em: h(48), ok: true },
    ],
    AGORA
  );
  assertEquals(parada.motivo, "sem_leitura_24h");
});

Deno.test("buraco de mais de uma hora vira pausa registrada", () => {
  if (ignore) return;
  const p = edge.julgarVigilia!(
    [
      { lido_em: h(7), ok: true },
      { lido_em: h(6), ok: true },
      { lido_em: h(3), ok: true },
    ],
    AGORA
  );
  assertEquals(p.pausas.length, 1);
});

Deno.test("leituras seguidas de meia em meia hora nao viram pausa", () => {
  if (ignore) return;
  const p = edge.julgarVigilia!(
    [
      { lido_em: h(30), ok: true },
      { lido_em: h(29.5), ok: true },
      { lido_em: h(29), ok: true },
    ],
    AGORA
  );
  assertEquals(p.pausas.length, 0, "pausas=" + JSON.stringify(p.pausas));
});

Deno.test("recusa de chave e leitura com falha tiram a aprovacao", () => {
  if (ignore) return;
  const comRecusa = leiturasACada(25);
  comRecusa.push({
    lido_em: h(3),
    ok: false,
    consumidor: "intruso",
    erro: "credencial_invalida",
  });
  const p = edge.julgarVigilia!(comRecusa, AGORA);
  assertEquals(p.recusas, 1);
  assertEquals(p.aprovado_1_dia, false);
  assertEquals(p.motivo, "recusa_de_chave");

  const comFalha = leiturasACada(25);
  comFalha.push({
    lido_em: h(4),
    ok: false,
    consumidor: "promo-360",
    erro: "porta_indisponivel",
  });
  assertEquals(edge.julgarVigilia!(comFalha, AGORA).motivo, "leitura_com_falha");
});
