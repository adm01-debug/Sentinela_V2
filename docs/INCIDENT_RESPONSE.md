# Incident Response Guide

Uma pagina. Vale para o Sentinela em producao: front em `https://sentinela-v2.vercel.app`
(Vercel), banco, auth, storage e edge functions no Supabase `jgnmwvzephsozsqmcpzb`.
Escrito em 08/12/2026 na E063. **Nao ensaiado**: nao houve simulacao de incidente
nem aviso real a ANPD. O plano existe no papel; o teste esta na etapa E063 do
checklist.

## Quem decide

| Papel | Quem e hoje | Decide |
| ----- | ----------- | ------ |
| Dono | Joaquim | Aceitar o incidente, avisar ANPD e titulares, derrubar servico, chamar apoio externo, escrever o post-mortem |
| Operacao tecnica | agente de IA que cuida do Sentinela | Tratar e conter com as ferramentas do repo (Supabase, Vercel, GitHub), registrar a linha do tempo |
| Encarregado (DPO) | a definir (D25) | Recebe o caso por `compliance@sentinela.app` |

Nao existe on-call nem plantao. Os prazos abaixo sao meta de priorizacao, nao
SLA com terceiros.

## Passos

1. **Detectar.** Alerta automatico, relato de usuario ou achado interno. Registrar
   data e hora (UTC) e o que foi visto.
2. **Triar.** Confirmar que e real e classificar:

   | Severidade | Quando | Meta de inicio |
   | ---------- | ------ | -------------- |
   | SEV1 | servico fora, vazamento ou suspeita de dado pessoal exposto | 15 minutos |
   | SEV2 | parte do servico fora ou lenta | 30 minutos |
   | SEV3 | funcao quebrada, sem impacto grande | 4 horas |
   | SEV4 | tela ou texto errado | 24 horas |

3. **Conter.** Nao apagar evidancia. Desligar acesso ou rotina envolvida, revogar
   segredo exposto (nunca colocando o segredo em chat, mural ou commit), e so
   depois restaurar do backup se preciso.
4. **Corrigir.** Causa raiz, correcao em ramo proprio, prova do que rodou, PR e
   deploy. Se for dado pessoal, anotar quais titulares e quais categorias foram
   afetados.
5. **Comunicar.** Dono decide o aviso. Em vazamento que possa causar risco
   relevante aos titulares, a LGPD (art. 48) manda comunicar a ANPD e os
   titulares em prazo razoavel; meta interna: **aviso em ate 72 horas apos a
   descoberta**, com o que houve, dados afetados, riscos e o que foi feito.
6. **Fechar.** Post-mortem em ate 48 horas (modelo abaixo), com acoes e dono de
   cada uma.

## Modelo de post-mortem

```markdown
# Incidente: [titulo]
- Data / duracao / severidade:
- Impacto (servicos, titulares, dados):
## Linha do tempo (UTC)
- HH:MM o que aconteceu
## Causa raiz
## O que foi feito
## Acoes (dono, prazo)
```

## Related Documentation

- [DISASTER_RECOVERY.md](./DISASTER_RECOVERY.md)
- [DATA_PRIVACY.md](./DATA_PRIVACY.md)
- [COMPLIANCE_GUIDE.md](./COMPLIANCE_GUIDE.md)
- [RUNBOOK.md](./RUNBOOK.md)
