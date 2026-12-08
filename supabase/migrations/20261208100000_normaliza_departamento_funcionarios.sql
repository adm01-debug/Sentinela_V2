-- Normaliza o vinculo funcionario -> departamento.
--
-- `employees.department` e texto livre e `departments.name` e o vocabulario
-- oficial. Medido em producao (08/12/2026, 8 funcionarios): 'RH' (1), 'TI' (1)
-- e 'Administrativo' (1) nao tinham par em `departments`.
--
-- Efeito do defeito: `resolveDepartmentEmployeeNames` (src/hooks/useDashboard.ts:104)
-- casa `department` por igualdade exata, entao os cards por departamento em
-- /departamentos/:id mostravam 0 pessoas enquanto 'Recursos Humanos' e
-- 'Tecnologia' apareciam vazios.
--
-- IDEMPOTENTE: rodar de novo nao muda nada.

begin;

-- 'Administrativo' ja existe no dado real do RH/Pessoal. Cria o departamento
-- correspondente em vez de reatribuir a pessoa a outro time.
insert into public.departments (name, description)
values ('Administrativo', 'Rotinas administrativas e apoio')
on conflict (name) do nothing;

update public.employees
   set department = 'Recursos Humanos',
       updated_at = now()
 where lower(btrim(department)) in ('rh', 'r.h.', 'recursos humanos', 'recursos humano');

update public.employees
   set department = 'Tecnologia',
       updated_at = now()
 where lower(btrim(department)) in ('ti', 'tecnologia', 'tecnologia da informacao',
                                    'tecnologia da informação', 'ti/tecnologia');

update public.employees
   set department = btrim(department),
       updated_at = now()
 where department is not null
   and department <> btrim(department);

commit;
