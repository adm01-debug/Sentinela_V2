import { assertEquals } from 'jsr:@std/assert@1';
import {
  corpoDoAck,
  decisaoDoUpdate,
  filtroDeNome,
  nomeDoAgente,
  resumoDoAck,
  violacaoDoAgente,
} from './ackRules.ts';

const chave = { company_id: 'emp-1', employee_name: 'José da Silva' };

Deno.test('nome vazio nao vira filtro', () => {
  assertEquals(nomeDoAgente('   '), null);
  assertEquals(nomeDoAgente(null), null);
  assertEquals(filtroDeNome(''), null);
});

Deno.test('filtro aceita nome com acento', () => {
  assertEquals(filtroDeNome('José'), 'Jos__');
});

Deno.test('agente reconhece violacao de nome com caixa diferente', () => {
  assertEquals(
    violacaoDoAgente({ company_id: 'emp-1', employee_name: 'JOSE DA SILVA' }, chave),
    true
  );
});

Deno.test('agente reconhece violacao do proprio nome sem acento', () => {
  assertEquals(
    violacaoDoAgente({ company_id: 'emp-1', employee_name: 'Jose da silva' }, chave),
    true
  );
});

Deno.test('agente nao age em violacao de outra empresa', () => {
  assertEquals(
    violacaoDoAgente({ company_id: 'emp-2', employee_name: 'JOSE DA SILVA' }, chave),
    false
  );
});

Deno.test('agente nao age em violacao de outro colaborador', () => {
  assertEquals(
    violacaoDoAgente({ company_id: 'emp-1', employee_name: 'Maria Souza' }, chave),
    false
  );
});

Deno.test('violacao sem colaborador nao vai para agente de pessoa', () => {
  assertEquals(violacaoDoAgente({ company_id: 'emp-1', employee_name: null }, chave), false);
});

Deno.test('chave sem colaborador pega violacao sem dono na mesma empresa', () => {
  assertEquals(
    violacaoDoAgente(
      { company_id: 'emp-1', employee_name: null },
      { company_id: 'emp-1', employee_name: null }
    ),
    true
  );
});

Deno.test('chave sem empresa nao bloqueia', () => {
  assertEquals(
    violacaoDoAgente(
      { company_id: 'emp-9', employee_name: 'JOSE DA SILVA' },
      { company_id: null, employee_name: 'José da Silva' }
    ),
    true
  );
});

Deno.test('reconhecimento ja feito devolve a assinatura original', () => {
  const body = corpoDoAck(true, 'abc123');
  assertEquals(body.already_acknowledged, true);
  assertEquals(body.signature, 'abc123');
});

Deno.test('primeiro reconhecimento devolve a assinatura gerada', () => {
  const body = corpoDoAck(false, 'def456');
  assertEquals(body.already_acknowledged, false);
  assertEquals(body.signature, 'def456');
});

Deno.test('update que nao gravou linha nao sobrescreve assinatura', () => {
  const d = decisaoDoUpdate(0, true, 'assinatura-original');
  assertEquals(d.http, 200);
  assertEquals(d.body.signature, 'assinatura-original');
});

Deno.test('update normal devolve 200 com assinatura', () => {
  const d = decisaoDoUpdate(1, false, 'nova');
  assertEquals(d.http, 200);
  assertEquals(d.body.already_acknowledged, false);
});

Deno.test('resumo diz se a auditoria foi gravada', () => {
  const r = resumoDoAck('acknowledged', false, false);
  assertEquals(r.audit_recorded, false);
  assertEquals(r.action, 'acknowledged');
});
