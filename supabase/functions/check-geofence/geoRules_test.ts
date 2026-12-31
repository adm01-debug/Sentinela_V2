import {
  acaoTomada,
  anelExterno,
  distanciaAteCerca,
  distanciaMetros,
  estaDentro,
  pontoDentroDoPoligono,
  pontoDentroDoRaio,
  umaViolacaoPorPonto,
  violaCerca,
  type Ponto,
} from "./geoRules.ts";

function assert(cond: unknown, msg: string) {
  if (!cond) throw new Error(msg);
}
function perto(actual: number, esperado: number, tolerancia: number, msg: string) {
  if (Math.abs(actual - esperado) > tolerancia) {
    throw new Error(`${msg}: esperado ~${esperado}, veio ${actual}`);
  }
}
function eq<T>(actual: T, esperado: T, msg: string) {
  if (JSON.stringify(actual) !== JSON.stringify(esperado)) {
    throw new Error(`${msg}: esperado ${JSON.stringify(esperado)}, veio ${JSON.stringify(actual)}`);
  }
}

const SP: Ponto = { latitude: -23.5505, longitude: -46.6333 };

// quadrado de ~1,1 km de lado em volta de SP
const QUADRADO: Ponto[] = [
  { latitude: -23.555, longitude: -46.638 },
  { latitude: -23.555, longitude: -46.628 },
  { latitude: -23.545, longitude: -46.628 },
  { latitude: -23.545, longitude: -46.638 },
];

const CERCA_RAIO = {
  id: "raio",
  name: "Predio",
  latitude: -23.5505,
  longitude: -46.6333,
  radius_meters: 100,
  restricted: false,
  required: true,
};

Deno.test("distanciaMetros: zero no mesmo ponto", () => {
  perto(distanciaMetros(SP, SP), 0, 0.001, "mesmo ponto");
});

Deno.test("distanciaMetros bate com a distancia real SP x RJ", () => {
  // ~360 km em linha reta
  const rj = { latitude: -22.9068, longitude: -43.1729 };
  perto(distanciaMetros(SP, rj), 360_500, 3_000, "SP-RJ");
});

Deno.test("distanciaMetros e simetrica", () => {
  const a = { latitude: -23.55, longitude: -46.63 };
  const b = { latitude: -23.56, longitude: -46.64 };
  perto(distanciaMetros(a, b), distanciaMetros(b, a), 0.001, "simetria");
});

Deno.test("pontoDentroDoRaio: dentro, fora e exatamente no limite", () => {
  assert(pontoDentroDoRaio(SP, SP, 100), "centro");
  const quaseFora = { latitude: -23.5515, longitude: -46.6333 }; // ~111 m
  assert(!pontoDentroDoRaio(quaseFora, SP, 100), "fora");
  const limite = { latitude: SP.latitude + 100 / 111_320, longitude: SP.longitude };
  assert(pontoDentroDoRaio(limite, SP, 100), "no limite conta como dentro");
});

Deno.test("pontoDentroDoRaio: raio zero ou negativo nao aceita ninguem", () => {
  assert(!pontoDentroDoRaio(SP, SP, 0), "raio 0");
  assert(!pontoDentroDoRaio(SP, SP, -50), "raio negativo");
});

Deno.test("pontoDentroDoPoligono: centro dentro, ponto distante fora", () => {
  assert(pontoDentroDoPoligono(SP, QUADRADO), "centro");
  assert(!pontoDentroDoPoligono({ latitude: -23.6, longitude: -46.7 }, QUADRADO), "longe");
});

Deno.test("o bug: ponto sobre a borda do poligono conta como dentro", () => {
  const bordaOeste: Ponto = { latitude: -23.5505, longitude: -46.638 };
  const vertice: Ponto = { latitude: -23.555, longitude: -46.638 };
  assert(pontoDentroDoPoligono(bordaOeste, QUADRADO), "no meio da aresta");
  assert(pontoDentroDoPoligono(vertice, QUADRADO), "exatamente no vertice");
});

Deno.test("cerca obrigatoria nao acusa abandono de quem esta no limite", () => {
  const cercaLimitrofe = {
    id: "q",
    name: "Quadra",
    latitude: -23.5505,
    longitude: -46.6333,
    radius_meters: 10,
    geometry: {
      type: "Polygon",
      coordinates: [QUADRADO.map((p) => [p.longitude, p.latitude]), []],
    },
    required: true,
    restricted: false,
  };
  assert(
    !violaCerca({ latitude: -23.5505, longitude: -46.638 }, cercaLimitrofe),
    "borda nao viola"
  );
});

Deno.test("pontoDentroDoPoligono: menos de 3 vertices nunca contem nada", () => {
  assert(!pontoDentroDoPoligono(SP, []), "vazio");
  assert(!pontoDentroDoPoligono(SP, [QUADRADO[0], QUADRADO[1]]), "dois vertices");
});

Deno.test("anelExterno le GeoJSON [longitude, latitude] na ordem certa", () => {
  const anel = anelExterno({
    type: "Polygon",
    coordinates: [QUADRADO.map((p) => [p.longitude, p.latitude])],
  });
  assert(anel !== null, "deveria aceitar");
  eq(anel!.length, 4, "vertices");
  perto(anel![0].latitude, -23.555, 1e-9, "latitude vem do indice 1");
  perto(anel![0].longitude, -46.638, 1e-9, "longitude vem do indice 0");
});

Deno.test("anelExterno aceita type em maiuscula", () => {
  assert(
    anelExterno({
      type: "POLYGON",
      coordinates: [QUADRADO.map((p) => [p.longitude, p.latitude])],
    }) !== null,
    "POLYGON"
  );
});

Deno.test("o bug: Polygon mal formado vira null em vez de lista vazia silenciosa", () => {
  eq(anelExterno(null), null, "null");
  eq(anelExterno({ type: "Polygon", coordinates: [] }), null, "coordinates vazio");
  eq(anelExterno({ type: "Polygon", coordinates: [[]] }), null, "anel vazio");
  eq(anelExterno({ type: "Point", coordinates: [1, 2] }), null, "Point nao e cerca");
  eq(
    anelExterno({ type: "Polygon", coordinates: [[[1, 2]], [[3, 4]]] }),
    null,
    "menos de 3 vertices"
  );
});

Deno.test("anelExterno descarta par malformado e mantem os validos", () => {
  const anel = anelExterno({
    type: "Polygon",
    coordinates: [
      [
        [-46.638, -23.555],
        ["lixo"],
        [null, 1],
        [Number.NaN, 2],
        [-46.628, -23.555],
        [-46.628, -23.545],
      ],
    ],
  });
  assert(anel !== null, "deveria sobrar 3");
  eq(anel!.length, 3, "so os validos");
});

Deno.test("estaDentro prefere o poligono quando ele existe", () => {
  const poligonoGrande = {
    ...CERCA_RAIO,
    geometry: { type: "Polygon", coordinates: [QUADRADO.map((p) => [p.longitude, p.latitude])] },
  };
  const longe = { latitude: -23.554, longitude: -46.637 };
  assert(estaDentro(longe, poligonoGrande), "dentro do poligono");
  assert(!estaDentro(longe, CERCA_RAIO), "fora do circulo de 100 m");
});

Deno.test("estaDentro sem geometria nem circulo nao contem ninguem", () => {
  assert(
    !estaDentro(SP, {
      id: "x",
      name: "vazia",
      latitude: null,
      longitude: null,
      radius_meters: null,
    }),
    "sem dados"
  );
});

Deno.test(
  "o bug: distancia de cerca poligonal e ate o vertice, nao ate o centro do circulo",
  () => {
    const cerca = {
      ...CERCA_RAIO,
      latitude: -23.5505,
      longitude: -46.6333,
      geometry: { type: "Polygon", coordinates: [QUADRADO.map((p) => [p.longitude, p.latitude])] },
    };
    const ponto: Ponto = { latitude: -23.5605, longitude: -46.638 };
    const d = distanciaAteCerca(ponto, cerca);
    assert(d !== null, "deveria calcular");
    // vertice mais proximo fica a ~610 m; o centro do quadrado a ~1,1 km
    perto(d!, 611, 30, "ate o vertice");
  }
);

Deno.test("distanciaAteCerca devolve null sem geometria nem centro", () => {
  eq(
    distanciaAteCerca(SP, {
      id: "x",
      name: "v",
      latitude: null,
      longitude: null,
      radius_meters: null,
    }),
    null,
    "sem dados"
  );
});

Deno.test("violaCerca: restrita violada por dentro, obrigatoria por fora", () => {
  const restrita = { ...CERCA_RAIO, required: false, restricted: true };
  assert(violaCerca(SP, restrita), "restrita com ponto dentro");
  assert(!violaCerca({ latitude: -23.6, longitude: -46.7 }, restrita), "restrita com ponto fora");
  assert(
    violaCerca({ latitude: -23.6, longitude: -46.7 }, CERCA_RAIO),
    "obrigatoria com ponto fora"
  );
  assert(!violaCerca(SP, CERCA_RAIO), "obrigatoria com ponto dentro");
});

Deno.test("cerca sem flag nenhuma nunca gera violacao", () => {
  assert(!violaCerca(SP, { ...CERCA_RAIO, required: false, restricted: false }), "neutra");
  assert(
    !violaCerca(
      { latitude: -23.6, longitude: -46.7 },
      { ...CERCA_RAIO, required: null, restricted: null }
    ),
    "nulas"
  );
});

Deno.test("o bug: cercas sobrepostas geram um alerta, nao dois, e vence a menor", () => {
  const r = umaViolacaoPorPonto([
    { id: "predio", radius_meters: 500 },
    { id: "sala-segura", radius_meters: 20 },
  ]);
  eq(r, ["sala-segura"], "menor raio");
});

Deno.test("umaViolacaoPorPonto mantem a unica quando nao ha sobreposicao", () => {
  eq(umaViolacaoPorPonto([{ id: "a", radius_meters: 10 }]), ["a"], "uma");
  eq(umaViolacaoPorPonto([]), [], "nenhuma");
});

Deno.test("umaViolacaoPorPonto poe poligono (sem raio) depois de circulo", () => {
  const r = umaViolacaoPorPonto([
    { id: "poligono", radius_meters: null },
    { id: "circulo", radius_meters: 300 },
  ]);
  eq(r, ["circulo"], "circulo com raio e mais especifico");
});

Deno.test("acaoTomada descreve o estado do ponto", () => {
  eq(acaoTomada(true), "inside", "dentro");
  eq(acaoTomada(false), "outside", "fora");
});
