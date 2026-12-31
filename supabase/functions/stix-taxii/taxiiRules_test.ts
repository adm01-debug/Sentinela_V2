import { assertEquals, assert } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { collectionDe, idColecaoValido, janelaDe, rotaTaxii } from "./taxiiRules.ts";

const AGORA = new Date("2026-12-23T12:00:00.000Z");
const EMPRESA = "aaaaaaaa-0000-0000-0000-000000000001";

Deno.test("collection deriva do company_id e e estavel", () => {
  assertEquals(collectionDe(EMPRESA), "aaaaaaaa000000000000000000000001");
  assertEquals(collectionDe(EMPRESA), collectionDe(EMPRESA));
  assert(idColecaoValido(collectionDe(EMPRESA)));
});

Deno.test("empresas diferentes nao colidem na collection", () => {
  const outra = "aaaaaaaa-0000-0000-0000-000000000002";
  assertEquals(collectionDe(EMPRESA) === collectionDe(outra), false);
});

Deno.test("parse de rota em todas as formas", () => {
  assertEquals(rotaTaxii("/stix-taxii"), { tipo: "raiz" });
  assertEquals(rotaTaxii("/stix-taxii/"), { tipo: "raiz" });
  assertEquals(rotaTaxii("/stix-taxii/collections"), { tipo: "collections" });
  const id = collectionDe(EMPRESA);
  assertEquals(rotaTaxii(`/stix-taxii/collections/${id}`), {
    tipo: "collection",
    collectionId: id,
  });
  assertEquals(rotaTaxii(`/stix-taxii/collections/${id}/objects`), {
    tipo: "objects",
    collectionId: id,
  });
  assertEquals(rotaTaxii(`/stix-taxii/collections/${id}/manifest`), {
    tipo: "manifest",
    collectionId: id,
  });
  assertEquals(rotaTaxii(`/stix-taxii/collections/${id}/objects/indicator--abc`), {
    tipo: "objeto",
    collectionId: id,
    objectId: "indicator--abc",
  });
});

Deno.test("rota invalida nao cai em objects por acidente", () => {
  // Um id de collection invalido nao pode virar "liste tudo".
  assertEquals(rotaTaxii("/stix-taxii/collections/xx/objects"), { tipo: "desconhecida" });
  assertEquals(rotaTaxii("/stix-taxii/collections"), { tipo: "collections" });
  assertEquals(rotaTaxii(`/stix-taxii/collections/${collectionDe(EMPRESA)}/outra`), {
    tipo: "desconhecida",
  });
  assertEquals(rotaTaxii("/nada"), { tipo: "desconhecida" });
});

Deno.test("janela padrao usa o dias_padrao da empresa", () => {
  const r = janelaDe(new URLSearchParams(), 30, AGORA);
  assert(!("erro" in r));
  assertEquals(r.ate, AGORA.toISOString());
  assertEquals(new Date(r.de).toISOString(), "2026-11-23T12:00:00.000Z");
});

Deno.test("dias_padrao absurdo e preso na faixa", () => {
  const zero = janelaDe(new URLSearchParams(), 0, AGORA);
  assert(!("erro" in zero));
  assertEquals(new Date(zero.de).toISOString(), "2026-12-22T12:00:00.000Z");
  const enorme = janelaDe(new URLSearchParams(), 99999, AGORA);
  assert(!("erro" in enorme));
  assertEquals(new Date(enorme.de).toISOString(), "2025-12-23T12:00:00.000Z");
});

Deno.test("added_after valido e respeitado", () => {
  const r = janelaDe(new URLSearchParams({ added_after: "2026-12-01T00:00:00Z" }), 30, AGORA);
  assert(!("erro" in r));
  assertEquals(r.de, "2026-12-01T00:00:00.000Z");
});

Deno.test("added_after invalido, futuro ou grande demais e recusado", () => {
  for (const ruim of ["ontem", "2999-01-01T00:00:00Z", "2025-01-01T00:00:00Z"]) {
    const r = janelaDe(new URLSearchParams({ added_after: ruim }), 30, AGORA);
    assert("erro" in r, `deveria recusar ${ruim}`);
  }
});
