# Orfaos de src/ — decisoes de 24/12/2026

Complementa `orfaos-src.md` (classificacao dos 105 orfaos originais). Este arquivo
registra apenas as decisoes tomadas depois dele, com a evidencia que sustenta cada
uma.

## `src/lib/circuitBreaker.ts` — saiu do baseline (ganhou consumidor)

Estava congelado como orfao no `orphan-baseline.json`. Passou a ser importado por
`src/hooks/useMapboxToken.ts:4`, que usa `circuitBreakers.mapbox.execute(pedirToken)`
para nao martelar a edge `get-mapbox-token`. E o primeiro consumidor real do
circuit breaker no front, e o guard ja sinalizou sozinho ("1 arquivo(s) do baseline
agora tem consumidor"). Baseline encolhido de 35 para 34 arquivos.

## `src/hooks/useEmployeeDetailPage.ts` — obsoleto por substituicao, mantido congelado

Ficou orfao porque a pagina evoluiu para outra arquitetura. Comparado campo a campo
com o que a tela usa hoje:

| O que o hook oferece                                         | Onde a pagina faz hoje                                                                                                                                             |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `employee` (`employees.select("*")` por id)                  | `useEmployee(id)` em `useEmployees.ts:93`                                                                                                                          |
| `updateEmployee` (mutation em `employees`)                   | botao Editar em `EmployeeHeader.tsx:79` abre `EmployeeEditDialog`; a mutation generica e `useUpdateEmployee` em `useEmployees.ts:173`                              |
| `violations` (`security_violations` por `employee_name`)     | `EmployeeViolationsTab`, que documenta no proprio cabecalho (linha 50) que le `security_violations.employee_name`                                                  |
| `activities` (`settings_audit_log` filtrada por `employees`) | `ActivityTimeline` em `EmployeeDetailPage.tsx:127`, que delega a `useActivityTimeline` (`src/hooks/useActivityTimeline.ts:29`), lendo a mesma `settings_audit_log` |
| `isLoading` / `error` / `refetch`                            | cobertos pelas queries de `useEmployees`                                                                                                                           |

O hook nao tem nenhum campo que a pagina tenha perdido: a versao da tela e
estritamente mais completa (timeline de jornada, versoes de entidade, timeline
forense, comparativo de equipe, PDF de jornada, exclusao LGPD). Nao ha o que
resgatar dele.

Mantido no baseline em vez de apagado porque a regra do repositorio e nao deletar
trabalho de agente sem prova de substituto completo, e a prova acima e boa — mas
quem decidir apagar deve conferir que `EmployeeDetailPage` continua usando
`EmployeeEditDialog` e `EmployeeViolationsTab`. Registrado aqui para nao virar
duvida de novo.
