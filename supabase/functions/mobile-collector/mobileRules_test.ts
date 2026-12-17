import { assertEquals } from 'https://deno.land/std@0.168.0/testing/asserts.ts';
import {
  MAX_DURACAO_SEGUNDOS,
  carimboDeColeta,
  duracaoSegura,
  hashAgentKey,
  identificadorDoAparelho,
  nomeDoAparelho,
  payloadDoAparelho,
  registrosDeAtividade,
  resumoDeApps,
} from './mobileRules.ts';

Deno.test('aparelho de mesma empresa recebe o mesmo identificador', () => {
  const a = identificadorDoAparelho('company-1', 'Galaxy A54', 'chave-1');
  const b = identificadorDoAparelho('company-1', 'Galaxy A54', 'chave-1');
  assertEquals(a, b);
});

Deno.test('mesmo nome de aparelho em empresas diferentes nao colide', () => {
  const a = identificadorDoAparelho('company-1', 'Galaxy A54', 'chave-1');
  const b = identificadorDoAparelho('company-2', 'Galaxy A54', 'chave-2');
  assertEquals(a === b, false);
  assertEquals(a.startsWith('company-1:'), true);
});

Deno.test('identificador do aparelho e estavel quando a chave troca', () => {
  // device_id e UNIQUE: trocar a chave do agente nao pode criar um aparelho novo
  const antes = identificadorDoAparelho('company-1', 'Galaxy A54', 'chave-1');
  const depois = identificadorDoAparelho('company-1', 'Galaxy A54', 'chave-2');
  assertEquals(antes, depois);
});

Deno.test('nome exibido nao carrega o prefixo da empresa', () => {
  assertEquals(nomeDoAparelho('Galaxy A54', 'chave-1'), 'Galaxy A54');
  assertEquals(nomeDoAparelho(null, 'chave-1'), 'chave-1');
  assertEquals(nomeDoAparelho(null, ''), 'Aparelho sem nome');
});

Deno.test('identificador cai no nome da chave quando o aparelho nao tem nome', () => {
  assertEquals(identificadorDoAparelho('company-1', null, 'chave-1'), 'company-1:chave-1');
});

Deno.test('duracao negativa, zero ou texto invalido vira nulo', () => {
  assertEquals(duracaoSegura(-5), null);
  assertEquals(duracaoSegura(0), null);
  assertEquals(duracaoSegura('abc'), null);
  assertEquals(duracaoSegura(undefined), null);
});

Deno.test('duracao e arredondada e limitada a 24 horas', () => {
  assertEquals(duracaoSegura(90.6), 91);
  assertEquals(duracaoSegura(999999), MAX_DURACAO_SEGUNDOS);
  assertEquals(duracaoSegura('120'), 120);
});

Deno.test('carimbo no futuro volta para o relogio do servidor', () => {
  const agora = new Date('2026-12-10T20:00:00Z');
  assertEquals(carimboDeColeta('2027-01-01T00:00:00Z', agora), agora.toISOString());
});

Deno.test('carimbo invalido ou ausente usa o relogio do servidor', () => {
  const agora = new Date('2026-12-10T20:00:00Z');
  assertEquals(carimboDeColeta('ontem', agora), agora.toISOString());
  assertEquals(carimboDeColeta(undefined, agora), agora.toISOString());
});

Deno.test('carimbo valido do app e preservado', () => {
  const agora = new Date('2026-12-10T20:00:00Z');
  assertEquals(carimboDeColeta('2026-12-10T19:30:00Z', agora), '2026-12-10T19:30:00.000Z');
});

Deno.test('atividade usa o id do aparelho, nunca o nome', () => {
  const linhas = registrosDeAtividade(
    '11111111-1111-4111-8111-111111111111',
    'Ana Souza',
    { location: { latitude: -23.5, longitude: -46.6, accuracy: 12 } },
    '2026-12-10T20:00:00.000Z',
  );

  assertEquals(linhas.length, 1);
  assertEquals(linhas[0].device_id, '11111111-1111-4111-8111-111111111111');
  assertEquals(linhas[0].activity_type, 'location');
  assertEquals((linhas[0].metadata as Record<string, unknown>).accuracy, 12);
  assertEquals('device_name' in linhas[0], false);
});

Deno.test('cada app enviado vira uma linha de uso', () => {
  const linhas = registrosDeAtividade(
    '11111111-1111-4111-8111-111111111111',
    'Ana Souza',
    {
      apps: [
        { package_name: 'com.whatsapp', app_name: 'WhatsApp', usage_time: 300 },
        { package_name: 'com.excel', app_name: 'Excel', usage_time: -10 },
      ],
    },
    '2026-12-10T20:00:00.000Z',
  );

  assertEquals(linhas.length, 2);
  assertEquals(linhas[0].duration_seconds, 300);
  assertEquals(linhas[1].duration_seconds, null);
  assertEquals((linhas[1].metadata as Record<string, unknown>).package_name, 'com.excel');
});

Deno.test('sem localizacao e sem apps nao grava nada', () => {
  assertEquals(registrosDeAtividade('id', 'Ana', {}, '2026-12-10T20:00:00.000Z'), []);
});

Deno.test('payload do aparelho nao inclui campo que nao existe na tabela', () => {
  const corpo = payloadDoAparelho(
    'company-1:Galaxy',
    'Ana Souza',
    { location: { latitude: -23.5, longitude: -46.6 }, battery: { level: 80, is_charging: true } },
    '2026-12-10T20:00:00.000Z',
  );

  assertEquals(corpo.device_id, 'company-1:Galaxy');
  assertEquals(corpo.last_location_lat, -23.5);
  assertEquals(corpo.is_active, true);
  assertEquals('battery_level' in corpo, false);
  assertEquals('is_charging' in corpo, false);
});

Deno.test('resumo de apps soma so duracoes validas', () => {
  assertEquals(
    resumoDeApps([
      { app_name: 'A', usage_time: 60 },
      { app_name: 'B', usage_time: -1 },
      { app_name: 'C' },
    ]),
    { total: 3, segundos: 60 },
  );
  assertEquals(resumoDeApps(undefined), { total: 0, segundos: 0 });
});

Deno.test('hash da chave e SHA-256 em hex', async () => {
  const hash = await hashAgentKey('sk_live_abc');
  assertEquals(hash.length, 64);
  assertEquals(/^[0-9a-f]+$/.test(hash), true);
  assertEquals(hash, await hashAgentKey('sk_live_abc'));
  assertEquals(hash === (await hashAgentKey('sk_live_abd')), false);
});
