import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { checkGeofenceSchemaV1, checkGeofenceSchemaV2, locationSchema } from "./schemas.ts";

const UUID = "123e4567-e89b-42d3-a456-426614174000";
const ANEL_FECHADO = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
  [0, 0],
];

const v2Valido = () => ({
  employee_id: UUID,
  device_id: "dev-1",
  location: { latitude: -23.5, longitude: -46.6 },
});

Deno.test("v2 aceita o payload minimo", () => {
  assertEquals(checkGeofenceSchemaV2.safeParse(v2Valido()).success, true);
});

Deno.test("v2 exige device_id — v1 nao pedia", () => {
  // device_id fica de fora de proposito: e o que o teste precisa omitir.
  const semDevice = { ...v2Valido(), device_id: undefined };
  assertEquals(checkGeofenceSchemaV2.safeParse(semDevice).success, false);
  assertEquals(checkGeofenceSchemaV2.safeParse({ ...v2Valido(), device_id: "" }).success, false);
  assertEquals(
    checkGeofenceSchemaV2.safeParse({ ...v2Valido(), device_id: "a".repeat(256) }).success,
    false
  );
  assertEquals(
    checkGeofenceSchemaV2.safeParse({ ...v2Valido(), device_id: "a".repeat(255) }).success,
    true
  );
});

Deno.test("v2 aninha a posicao em location; v1 recebe latitude na raiz", () => {
  // O formato antigo nao serve para v2 e vice-versa: e outro contrato.
  assertEquals(
    checkGeofenceSchemaV2.safeParse({
      employee_id: UUID,
      device_id: "d",
      latitude: 1,
      longitude: 2,
    }).success,
    false
  );
  assertEquals(
    checkGeofenceSchemaV1.safeParse({ employee_id: UUID, latitude: 1, longitude: 2 }).success,
    true
  );
  assertEquals(checkGeofenceSchemaV1.safeParse(v2Valido()).success, false);
});

Deno.test("location aceita accuracy 0 — v1 exigia positiva", () => {
  const zero = { latitude: 0, longitude: 0, accuracy: 0 };
  assertEquals(locationSchema.safeParse(zero).success, true);
  // v1 continua com o contrato antigo: positivamente maior que zero.
  assertEquals(
    checkGeofenceSchemaV1.safeParse({ employee_id: UUID, latitude: 0, longitude: 0, accuracy: 0 })
      .success,
    false
  );
});

Deno.test("location rejeita speed e heading negativos e heading acima de 360", () => {
  assertEquals(locationSchema.safeParse({ latitude: 0, longitude: 0, speed: -1 }).success, false);
  assertEquals(locationSchema.safeParse({ latitude: 0, longitude: 0, heading: -1 }).success, false);
  assertEquals(
    locationSchema.safeParse({ latitude: 0, longitude: 0, heading: 361 }).success,
    false
  );
  assertEquals(locationSchema.safeParse({ latitude: 0, longitude: 0, heading: 360 }).success, true);
  assertEquals(locationSchema.safeParse({ latitude: 0, longitude: 0, heading: 0 }).success, true);
});

Deno.test("v2 preenche check_all = false quando omitido", () => {
  const r = checkGeofenceSchemaV2.safeParse(v2Valido());
  assertEquals(r.success, true);
  assertEquals(r.success && r.data.check_all, false);
});

Deno.test("v2 aceita lista explicita de cercas", () => {
  assertEquals(
    checkGeofenceSchemaV2.safeParse({ ...v2Valido(), geofence_ids: [UUID] }).success,
    true
  );
  assertEquals(
    checkGeofenceSchemaV2.safeParse({ ...v2Valido(), geofence_ids: ["nao-uuid"] }).success,
    false
  );
});

Deno.test('geometria nula e aceita — significa "usa a cerca cadastrada"', () => {
  assertEquals(checkGeofenceSchemaV2.safeParse({ ...v2Valido(), geometry: null }).success, true);
});

Deno.test("poligono fechado com 4+ pontos e aceito", () => {
  const r = checkGeofenceSchemaV2.safeParse({
    ...v2Valido(),
    geometry: { type: "Polygon", coordinates: [ANEL_FECHADO] },
  });
  assertEquals(r.success, true);
});

Deno.test("poligono nao fechado e rejeitado", () => {
  const anelAberto = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ];
  const r = checkGeofenceSchemaV2.safeParse({
    ...v2Valido(),
    geometry: { type: "Polygon", coordinates: [anelAberto] },
  });
  assertEquals(r.success, false);
});

Deno.test("poligono fechado mas com menos de 4 pontos e rejeitado", () => {
  const trianguloInvalido = [
    [0, 0],
    [1, 0],
    [0, 0],
  ];
  const r = checkGeofenceSchemaV2.safeParse({
    ...v2Valido(),
    geometry: { type: "Polygon", coordinates: [trianguloInvalido] },
  });
  assertEquals(r.success, false);
});

Deno.test("primeiro e ultimo ponto divergentes reprovam o anel", () => {
  const anelTorto = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
    [0, 2],
  ];
  const r = checkGeofenceSchemaV2.safeParse({
    ...v2Valido(),
    geometry: { type: "Polygon", coordinates: [anelTorto] },
  });
  assertEquals(r.success, false);
});

Deno.test("so Polygon e aceito", () => {
  const r = checkGeofenceSchemaV2.safeParse({
    ...v2Valido(),
    geometry: { type: "Point", coordinates: [ANEL_FECHADO] },
  });
  assertEquals(r.success, false);
});
