import { assertEquals, assertAlmostEquals, assert } from "jsr:@std/assert@1";
import { HalfSpaceTrees, normalize, zScore } from "./halfSpaceTrees.ts";

// --- normalize ------------------------------------------------------------

Deno.test("normalize devolve 0.5 quando o desvio padrao e zero", () => {
  // Sem variacao nao existe referencia: o valor nao pode virar anomalia.
  assertEquals(normalize(42, 10, 0), 0.5);
});

Deno.test("normalize mapeia a media para 0.5", () => {
  assertAlmostEquals(normalize(50, 50, 5), 0.5, 1e-9);
});

Deno.test("normalize apara z-score acima de 3 no teto 1", () => {
  assertAlmostEquals(normalize(200, 50, 5), 1, 1e-9);
});

Deno.test("normalize apara z-score abaixo de -3 no piso 0", () => {
  assertAlmostEquals(normalize(-100, 50, 5), 0, 1e-9);
});

Deno.test("normalize respeita os limites para -1, 0 e 1 sigma", () => {
  assertAlmostEquals(normalize(45, 50, 5), 2 / 6, 1e-9);
  assertAlmostEquals(normalize(55, 50, 5), 4 / 6, 1e-9);
});

// --- zScore ---------------------------------------------------------------

Deno.test("zScore devolve 0 quando o desvio padrao e zero", () => {
  assertEquals(zScore(999, 10, 0), 0);
});

Deno.test("zScore calcula o desvio em sigmas", () => {
  assertEquals(zScore(70, 50, 5), 4);
  assertEquals(zScore(30, 50, 5), -4);
});

Deno.test("zScore e zero na media", () => {
  assertEquals(zScore(50, 50, 5), 0);
});

// --- HalfSpaceTrees -------------------------------------------------------

const CONFIG = { numTrees: 20, maxDepth: 6, windowSize: 100 };

/** Vetor determinístico a partir do indice, para o teste nao depender de aleatorio. */
function vetorBase(i: number, dims: number): number[] {
  return Array.from({ length: dims }, (_, d) => ((i * 7 + d * 13) % 100) / 100);
}

Deno.test("score devolve 0 antes do fit", () => {
  // Modelo nao treinado nao pode acusar ninguem.
  const hst = new HalfSpaceTrees(3, CONFIG);
  assertEquals(hst.score([0.5, 0.5, 0.5]), 0);
});

Deno.test("score fica no intervalo [0,1] depois do fit", () => {
  const hst = new HalfSpaceTrees(3, CONFIG);
  const treino = Array.from({ length: 80 }, (_, i) => vetorBase(i, 3));
  hst.fit(treino);

  for (const vec of treino) {
    const s = hst.score(vec);
    assert(s >= 0 && s <= 1, `score fora do intervalo: ${s}`);
  }
});

Deno.test("score nao explode com vetor de outra dimensao", () => {
  // updateNode/scoreNode caem em 0.5 quando o indice nao existe: nao pode lancar.
  const hst = new HalfSpaceTrees(3, CONFIG);
  hst.fit([vetorBase(1, 3), vetorBase(2, 3)]);
  const s = hst.score([]);
  assert(s >= 0 && s <= 1);
});

Deno.test("score e determinístico para o mesmo vetor apos o fit", () => {
  // O modelo e aleatorio na construcao, mas fixo depois: dois scores do mesmo
  // vetor tem que ser identicos (o resultado nao pode oscilar entre chamadas).
  const hst = new HalfSpaceTrees(3, CONFIG);
  hst.fit(Array.from({ length: 60 }, (_, i) => vetorBase(i, 3)));
  const vec = vetorBase(5, 3);
  assertEquals(hst.score(vec), hst.score(vec));
});

Deno.test("fit acumula massa de referencia: mais treino aproxima o score de 0", () => {
  // A massa de referencia cresce com o fit; um vetor que ja apareceu no treino
  // nao pode continuar com score alto indefinidamente.
  const hst = new HalfSpaceTrees(2, { numTrees: 10, maxDepth: 4, windowSize: 100 });
  const treino = Array.from({ length: 50 }, (_, i) => vetorBase(i, 2));
  hst.fit(treino);
  const antes = hst.score(treino[0]);
  hst.fit(treino);
  const depois = hst.score(treino[0]);
  assert(depois <= antes, `score subiu apos mais treino: ${antes} -> ${depois}`);
});

Deno.test("configuracao parcial nao quebra: usa os padroes que faltam", () => {
  const hst = new HalfSpaceTrees(4, { maxDepth: 3 });
  hst.fit([vetorBase(1, 4)]);
  const s = hst.score(vetorBase(1, 4));
  assert(s >= 0 && s <= 1);
});
