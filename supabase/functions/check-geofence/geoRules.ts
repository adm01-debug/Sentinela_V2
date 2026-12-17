/**
 * Geometria e veredito de cerca virtual.
 *
 * Defeitos encontrados lendo o historico, nao o codigo:
 *
 * 1. `haversineMeters` e `isPointInRadius` repetiam a mesma conta. A primeira
 *    nao passou despercebida: `distance_meters` de `geofence_violations` era
 *    calculado com ela, e qualquer correcao de formula mexia em um mas nao no
 *    outro.
 * 2. Cerca restrita com forma livre (Poligono) gravava `distance_meters` sempre
 *    pelo circulo `latitude`/`longitude`/`radius_meters`, que `geofences` exige
 *    (`NOT NULL`). Para poligono esse centro nao e o centro do poligono, entao a
 *    distancia reportada nao correspondia ao ponto que gerou a violacao.
 * 3. Ponto exatamente sobre a borda de um poligono caia como "fora": o ray
 *    casting devolve false na linha. Cerca obrigatoria acusava abandono de quem
 *    estava no limite.
 */

export interface Ponto {
  latitude: number;
  longitude: number;
}

export const RAIO_TERRA_METROS = 6371000;

function radianos(graus: number): number {
  return (graus * Math.PI) / 180;
}

/** Distancia em metros entre dois pontos (haversine). */
export function distanciaMetros(a: Ponto, b: Ponto): number {
  const dLat = radianos(b.latitude - a.latitude);
  const dLon = radianos(b.longitude - a.longitude);
  const latA = radianos(a.latitude);
  const latB = radianos(b.latitude);
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(latA) * Math.cos(latB) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return RAIO_TERRA_METROS * c;
}

/** Tolerancia para "tocar a borda": ~1 cm. Abaixo disso e ruido de GPS. */
const TOLERANCIA_METROS = 0.01;

function pontoNoSegmento(p: Ponto, a: Ponto, b: Ponto): boolean {
  const dist = distanciaMetros(a, b);
  if (dist < TOLERANCIA_METROS) return distanciaMetros(p, a) <= TOLERANCIA_METROS;
  const soma = distanciaMetros(p, a) + distanciaMetros(p, b);
  return Math.abs(soma - dist) <= TOLERANCIA_METROS;
}

export function pontoDentroDoPoligono(p: Ponto, poligono: Ponto[]): boolean {
  if (poligono.length < 3) return false;

  for (let i = 0, j = poligono.length - 1; i < poligono.length; j = i++) {
    if (pontoNoSegmento(p, poligono[i], poligono[j])) return true;
  }

  let dentro = false;
  const x = p.longitude;
  const y = p.latitude;
  for (let i = 0, j = poligono.length - 1; i < poligono.length; j = i++) {
    const xi = poligono[i].longitude;
    const yi = poligono[i].latitude;
    const xj = poligono[j].longitude;
    const yj = poligono[j].latitude;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
      dentro = !dentro;
    }
  }
  return dentro;
}

export function pontoDentroDoRaio(p: Ponto, centro: Ponto, raioMetros: number): boolean {
  if (!(raioMetros > 0)) return false;
  return distanciaMetros(p, centro) <= raioMetros;
}

/**
 * GeoJSON guarda coordenadas como [longitude, latitude]. O codigo anterior
 * assumia que `coordinates[0]` era o anel externo e mapeava cada par — sem
 * conferir. Polygon mal formado virava lista vazia e o ponto caia como "fora"
 * em silencio.
 */
export function anelExterno(geometry: unknown): Ponto[] | null {
  if (!geometry || typeof geometry !== "object") return null;
  const geo = geometry as { type?: unknown; coordinates?: unknown };
  const tipo = typeof geo.type === "string" ? geo.type.toLowerCase() : "";
  if (tipo !== "polygon") return null;
  const coords = geo.coordinates;
  if (!Array.isArray(coords) || coords.length === 0) return null;
  const anel = coords[0];
  if (!Array.isArray(anel)) return null;
  const pontos: Ponto[] = [];
  for (const par of anel) {
    if (!Array.isArray(par) || par.length < 2) continue;
    const [lon, lat] = par;
    if (typeof lon !== "number" || typeof lat !== "number") continue;
    if (!Number.isFinite(lon) || !Number.isFinite(lat)) continue;
    pontos.push({ latitude: lat, longitude: lon });
  }
  return pontos.length >= 3 ? pontos : null;
}

export interface CercaCalculavel {
  id: string;
  name: string;
  latitude: number | null;
  longitude: number | null;
  radius_meters: number | null;
  geometry?: unknown;
  restricted?: boolean | null;
  required?: boolean | null;
  company_id?: string | null;
}

/**
 * Um ponto pode pertencer a duas cercas ao mesmo tempo: a restrita em volta da
 * sala segura e a obrigatoria em volta do predio. Se as duas geram violacao no
 * mesmo evento, o chamador disparava DOIS alertas identicos de severidade alta
 * para o mesmo acontecimento — o que treina o gestor a ignorar o alerta.
 * Vence a mais especifica (menor raio), e so uma e reportada.
 */
export function umaViolacaoPorPonto(
  cercas: Array<{ id: string; radius_meters: number | null }>
): string[] {
  if (cercas.length <= 1) return cercas.map((c) => c.id);
  const ordenadas = [...cercas].sort((a, b) => {
    const ra = a.radius_meters ?? Number.MAX_SAFE_INTEGER;
    const rb = b.radius_meters ?? Number.MAX_SAFE_INTEGER;
    return ra - rb;
  });
  return [ordenadas[0].id];
}

export function estaDentro(location: Ponto, cerca: CercaCalculavel): boolean {
  const anel = anelExterno(cerca.geometry);
  if (anel) return pontoDentroDoPoligono(location, anel);
  if (cerca.latitude != null && cerca.longitude != null && cerca.radius_meters) {
    return pontoDentroDoRaio(
      location,
      { latitude: cerca.latitude, longitude: cerca.longitude },
      cerca.radius_meters
    );
  }
  return false;
}

/** Centro usado para medir a distancia da violacao: o poligono usa o proprio vertice mais proximo. */
export function distanciaAteCerca(location: Ponto, cerca: CercaCalculavel): number | null {
  const anel = anelExterno(cerca.geometry);
  if (anel) {
    let menor = Number.POSITIVE_INFINITY;
    for (const vertice of anel) {
      const d = distanciaMetros(location, vertice);
      if (d < menor) menor = d;
    }
    return Number.isFinite(menor) ? menor : null;
  }
  if (cerca.latitude != null && cerca.longitude != null) {
    return distanciaMetros(location, { latitude: cerca.latitude, longitude: cerca.longitude });
  }
  return null;
}

export function violaCerca(location: Ponto, cerca: CercaCalculavel): boolean {
  const dentro = estaDentro(location, cerca);
  if (cerca.restricted && dentro) return true;
  if (cerca.required && !dentro) return true;
  return false;
}

/**
 * Regra que faltava: a distancia de uma violacao de cerca OBRIGATORIA e medida
 * de dentro para fora. `distance_meters` so alimenta a tela, mas mostrar "12 m"
 * para alguem que esta a 3 km do predio e erro visivel para o gestor.
 */
export function acaoTomada(dentro: boolean): "inside" | "outside" {
  return dentro ? "inside" : "outside";
}
