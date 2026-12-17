import { assertEquals } from 'https://deno.land/std@0.168.0/testing/asserts.ts';
import {
  agruparPorFuncionario,
  agruparPorHora,
  desvioPadrao,
  horasDaJanela,
  limiteDeProbabilidade,
  desvioAbsolutoMedio,
  mediana,
  media,
  preverPorFuncionario,
  preverPorHora,
  severidadeDeUsuario,
  severidadePorZScore,
  zScoreRobusto,
} from './anomalyRules.ts';

function emHora(hora: number, minutos = 0): string {
  return `2026-12-10T${String(hora).padStart(2, '0')}:${String(minutos).padStart(2, '0')}:00Z`;
}

Deno.test('janela desconhecida cai em 24 h', () => {
  assertEquals(horasDaJanela('24h'), 24);
  assertEquals(horasDaJanela('7d'), 168);
  assertEquals(horasDaJanela('30d'), 720);
  assertEquals(horasDaJanela('1 ano'), 24);
  assertEquals(horasDaJanela(null), 24);
});

Deno.test('threshold fora de 0..1 volta ao padrao', () => {
  assertEquals(limiteDeProbabilidade(0.9), 0.9);
  assertEquals(limiteDeProbabilidade(0), 0.7);
  assertEquals(limiteDeProbabilidade(-1), 0.7);
  assertEquals(limiteDeProbabilidade(3), 0.7);
  assertEquals(limiteDeProbabilidade('abc'), 0.7);
});

Deno.test('media e desvio padrao populacional', () => {
  assertEquals(media([2, 4, 6]), 4);
  assertEquals(desvioPadrao([2, 4, 6]), Math.sqrt(8 / 3));
  assertEquals(desvioPadrao([5]), 0);
  assertEquals(media([]), 0);
});

Deno.test('agrupamento por hora ignora carimbo invalido e ausente', () => {
  const grupos = agruparPorHora([
    { recorded_at: emHora(9) },
    { recorded_at: emHora(9, 30) },
    { recorded_at: 'ontem' },
    { created_at: emHora(10) },
    {},
  ]);

  assertEquals(grupos, { 9: 2, 10: 1 });
});

Deno.test('agrupamento por funcionario ignora nome vazio', () => {
  const grupos = agruparPorFuncionario([
    { employee_name: 'Ana' },
    { employee_name: 'Ana' },
    { employee_name: '  ' },
    { employee_name: null },
    { employee_name: 'Bia' },
  ]);

  assertEquals(grupos, { Ana: 2, Bia: 1 });
});

Deno.test('severidade por hora segue o z-score', () => {
  assertEquals(severidadePorZScore(2.2), 'low');
  assertEquals(severidadePorZScore(2.8), 'medium');
  assertEquals(severidadePorZScore(3.5), 'high');
  assertEquals(severidadePorZScore(-4), 'high');
});

Deno.test('severidade de usuario comeca em medium', () => {
  assertEquals(severidadeDeUsuario(2.6), 'medium');
  assertEquals(severidadeDeUsuario(3.2), 'high');
  assertEquals(severidadeDeUsuario(4.5), 'critical');
});

Deno.test('menos de tres horas de atividade nao gera previsao', () => {
  const previsoes = preverPorHora(
    [{ recorded_at: emHora(9) }, { recorded_at: emHora(10) }, { recorded_at: emHora(10) }],
    { threshold: 0.5 },
  );

  assertEquals(previsoes, []);
});

Deno.test('hora com volume muito acima vira anomalia alta', () => {
  const linhas = [
    { recorded_at: emHora(8) },
    { recorded_at: emHora(9) },
    { recorded_at: emHora(10) },
    { recorded_at: emHora(11) },
    ...Array.from({ length: 60 }, () => ({ recorded_at: emHora(12) })),
  ];
  const previsoes = preverPorHora(linhas, { threshold: 0.5, agora: '2026-12-10T13:00:00Z' });

  assertEquals(previsoes.length, 1);
  assertEquals(previsoes[0].type, 'unusual_high_activity');
  assertEquals(previsoes[0].severity, 'high');
  assertEquals(previsoes[0].probability > 0.7, true);
  assertEquals(previsoes[0].timestamp, '2026-12-10T13:00:00Z');
});

Deno.test('threshold filtra a previsao pela probabilidade calculada', () => {
  const linhas = [
    { recorded_at: emHora(8) },
    { recorded_at: emHora(9) },
    { recorded_at: emHora(10) },
    ...Array.from({ length: 20 }, () => ({ recorded_at: emHora(11) })),
  ];

  // Desvio robusto grande: a probabilidade satura em 0.99, entao passa em 0.5
  // e tambem em 0.99 (o limite e `>=`).
  assertEquals(preverPorHora(linhas, { threshold: 0.5 }).length, 1);
  assertEquals(preverPorHora(linhas, { threshold: 1 }).length, 0);
});

Deno.test('desvio pequeno nem ultrapassa o z minimo', () => {
  // 4 horas com 10..13 registros: variacao normal, nenhuma anomalia.
  const linhas = [8, 9, 10, 11].flatMap((hora, i) =>
    Array.from({ length: 10 + i }, () => ({ recorded_at: emHora(hora) }))
  );

  assertEquals(preverPorHora(linhas, { threshold: 0.1 }), []);
});

Deno.test('mediana e MAD resistem ao outlier', () => {
  assertEquals(mediana([1, 1, 1, 1, 60]), 1);
  assertEquals(desvioAbsolutoMedio([1, 1, 1, 1, 60]), 0);
  assertEquals(zScoreRobusto(60, 1, 0), Number.POSITIVE_INFINITY);
  assertEquals(zScoreRobusto(1, 1, 0), 0);
  assertEquals(mediana([2, 4, 6, 8]), 5);
  assertEquals(mediana([]), 0);
});

Deno.test('funcionario muito acima do grupo vira anomalia critica', () => {
  const linhas = [
    ...Array.from({ length: 3 }, () => ({ employee_name: 'Ana' })),
    ...Array.from({ length: 3 }, () => ({ employee_name: 'Bia' })),
    ...Array.from({ length: 3 }, () => ({ employee_name: 'Caio' })),
    ...Array.from({ length: 80 }, () => ({ employee_name: 'Robo' })),
  ];
  const previsoes = preverPorFuncionario(linhas, { threshold: 0.5 });

  assertEquals(previsoes.length, 1);
  assertEquals(previsoes[0].type, 'abnormal_user_activity');
  assertEquals(previsoes[0].affectedEntities, ['Robo']);
  assertEquals(previsoes[0].severity, 'critical');
});

Deno.test('um unico funcionario nao vira anomalia contra ele mesmo', () => {
  const previsoes = preverPorFuncionario(
    Array.from({ length: 50 }, () => ({ employee_name: 'Ana' })),
    { threshold: 0.1 },
  );

  assertEquals(previsoes, []);
});

Deno.test('todo mundo igual nao gera anomalia (desvio zero)', () => {
  const previsoes = preverPorFuncionario(
    [
      ...Array.from({ length: 5 }, () => ({ employee_name: 'Ana' })),
      ...Array.from({ length: 5 }, () => ({ employee_name: 'Bia' })),
      ...Array.from({ length: 5 }, () => ({ employee_name: 'Caio' })),
    ],
    { threshold: 0.1 },
  );

  assertEquals(previsoes, []);
});
