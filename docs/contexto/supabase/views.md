# Views

> ⚠️ Seção `views` não pôde ser atualizada nesta coleta (ver errors.md); mostrando a versão anterior.


## public.activities (view)

| campo | valor |
|---|---|
| owner | postgres |
| security_invoker | sim |
| opções | security_invoker=true |
| depende de | public.activity_logs |
| populada | n/a |
| comentário |  |


```sql
SELECT id,
    user_id AS employee_id,
    activity_type,
    description,
    entity_type,
    entity_id,
    created_at,
    NULL::numeric AS productivity_score
   FROM activity_logs;
```

## public.slack_webhook_mttr (view)

| campo | valor |
|---|---|
| owner | postgres |
| security_invoker | sim |
| opções | security_invoker=true |
| depende de | public.slack_integrations, public.slack_notification_dlq |
| populada | n/a |
| comentário |  |


```sql
WITH recoveries AS (
         SELECT d.integration_id,
            i.name AS integration_name,
            d.created_at AS pause_time,
            ( SELECT min(r.replayed_at) AS min
                   FROM slack_notification_dlq r
                  WHERE r.integration_id = d.integration_id AND r.replay_success = true AND r.replayed_at > d.created_at) AS recovered_at
           FROM slack_notification_dlq d
             JOIN slack_integrations i ON i.id = d.integration_id
          WHERE d.permanent = true
        ), durations AS (
         SELECT recoveries.integration_id,
            recoveries.integration_name,
            EXTRACT(epoch FROM recoveries.recovered_at - recoveries.pause_time) AS seconds_to_recover
           FROM recoveries
          WHERE recoveries.recovered_at IS NOT NULL
        )
 SELECT integration_id,
    integration_name,
    count(*)::integer AS recovery_events,
    round(avg(seconds_to_recover))::integer AS mttr_avg_seconds,
    round(percentile_cont(0.5::double precision) WITHIN GROUP (ORDER BY (seconds_to_recover::double precision)))::integer AS mttr_p50_seconds,
    round(percentile_cont(0.95::double precision) WITHIN GROUP (ORDER BY (seconds_to_recover::double precision)))::integer AS mttr_p95_seconds,
    max(seconds_to_recover)::integer AS mttr_max_seconds
   FROM durations
  GROUP BY integration_id, integration_name;
```

## public.violations (view)

| campo | valor |
|---|---|
| owner | postgres |
| security_invoker | sim |
| opções | security_invoker=true |
| depende de | public.security_violations |
| populada | n/a |
| comentário |  |


```sql
SELECT id,
    employee_name,
    policy_name,
    violation_type,
    severity,
    description,
    device,
    ip_address,
    read,
    created_at,
    screenshot_url,
    location,
    notified_employee,
    notified_admin,
    status,
    assigned_to,
    resolved_at,
    resolved_by,
    company_id,
    resolution_notes,
    employee_notified_at,
    employee_acknowledged_at,
    employee_ack_reason,
    employee_ack_signature,
    employee_ack_ip,
    employee_ack_device,
    dispute_status
   FROM security_violations;
```
