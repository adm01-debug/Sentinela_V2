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

## public.all_click_logs (view)

| campo | valor |
|---|---|
| owner | postgres |
| security_invoker | sim |
| opções | security_invoker=true |
| depende de | public.click_logs, public.click_logs_partitioned |
| populada | n/a |
| comentário |  |


```sql
SELECT click_logs.id,
    click_logs.employee_name,
    click_logs.click_type,
    click_logs.x_position,
    click_logs.y_position,
    click_logs.target_element,
    click_logs.url,
    click_logs.window_title,
    click_logs.app_name,
    click_logs.device,
    click_logs.recorded_at,
    click_logs.created_at
   FROM click_logs
UNION ALL
 SELECT click_logs_partitioned.id,
    click_logs_partitioned.employee_name,
    click_logs_partitioned.click_type,
    click_logs_partitioned.x_position,
    click_logs_partitioned.y_position,
    click_logs_partitioned.target_element,
    click_logs_partitioned.url,
    click_logs_partitioned.window_title,
    click_logs_partitioned.app_name,
    click_logs_partitioned.device,
    click_logs_partitioned.recorded_at,
    click_logs_partitioned.created_at
   FROM click_logs_partitioned;
```

## public.all_keystroke_logs (view)

| campo | valor |
|---|---|
| owner | postgres |
| security_invoker | sim |
| opções | security_invoker=true |
| depende de | public.keystroke_logs, public.keystroke_logs_partitioned |
| populada | n/a |
| comentário |  |


```sql
SELECT keystroke_logs.id,
    keystroke_logs.employee_name,
    keystroke_logs.keystrokes_count,
    keystroke_logs.active_time_seconds,
    keystroke_logs.idle_time_seconds,
    keystroke_logs.app_name,
    keystroke_logs.device,
    keystroke_logs.recorded_at,
    keystroke_logs.created_at
   FROM keystroke_logs
UNION ALL
 SELECT keystroke_logs_partitioned.id,
    keystroke_logs_partitioned.employee_name,
    keystroke_logs_partitioned.keystrokes_count,
    keystroke_logs_partitioned.active_time_seconds,
    keystroke_logs_partitioned.idle_time_seconds,
    keystroke_logs_partitioned.app_name,
    keystroke_logs_partitioned.device,
    keystroke_logs_partitioned.recorded_at,
    keystroke_logs_partitioned.created_at
   FROM keystroke_logs_partitioned;
```

## public.all_mobile_activity_logs (view)

| campo | valor |
|---|---|
| owner | postgres |
| security_invoker | sim |
| opções | security_invoker=true |
| depende de | public.mobile_activity_logs, public.mobile_activity_logs_partitioned |
| populada | n/a |
| comentário |  |


```sql
SELECT mobile_activity_logs.id,
    mobile_activity_logs.employee_name,
    mobile_activity_logs.activity_type,
    mobile_activity_logs.app_name,
    mobile_activity_logs.duration_seconds,
    mobile_activity_logs.latitude,
    mobile_activity_logs.longitude,
    mobile_activity_logs.device_id,
    mobile_activity_logs.metadata,
    mobile_activity_logs.recorded_at,
    mobile_activity_logs.created_at
   FROM mobile_activity_logs
UNION ALL
 SELECT mobile_activity_logs_partitioned.id,
    mobile_activity_logs_partitioned.employee_name,
    mobile_activity_logs_partitioned.activity_type,
    mobile_activity_logs_partitioned.app_name,
    mobile_activity_logs_partitioned.duration_seconds,
    mobile_activity_logs_partitioned.latitude,
    mobile_activity_logs_partitioned.longitude,
    mobile_activity_logs_partitioned.device_id,
    mobile_activity_logs_partitioned.metadata,
    mobile_activity_logs_partitioned.recorded_at,
    mobile_activity_logs_partitioned.created_at
   FROM mobile_activity_logs_partitioned;
```

## public.all_productivity_logs (view)

| campo | valor |
|---|---|
| owner | postgres |
| security_invoker | sim |
| opções | security_invoker=true |
| depende de | public.productivity_logs, public.productivity_logs_partitioned |
| populada | n/a |
| comentário |  |


```sql
SELECT productivity_logs.id,
    productivity_logs.employee_name,
    productivity_logs.productive_time_seconds,
    productivity_logs.unproductive_time_seconds,
    productivity_logs.neutral_time_seconds,
    productivity_logs.apps_used,
    productivity_logs.device,
    productivity_logs.recorded_date,
    productivity_logs.created_at
   FROM productivity_logs
UNION ALL
 SELECT productivity_logs_partitioned.id,
    productivity_logs_partitioned.employee_name,
    productivity_logs_partitioned.productive_time_seconds,
    productivity_logs_partitioned.unproductive_time_seconds,
    productivity_logs_partitioned.neutral_time_seconds,
    productivity_logs_partitioned.apps_used,
    productivity_logs_partitioned.device,
    productivity_logs_partitioned.recorded_date,
    productivity_logs_partitioned.created_at
   FROM productivity_logs_partitioned;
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
