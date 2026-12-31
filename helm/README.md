# Sentinela — Helm chart (air-gapped / on-premises)

Chart para instalar a plataforma Sentinela em Kubernetes próprio, inclusive em
ambiente **air-gapped** (sem acesso à internet).

## O que o chart cria

| Template          | Recurso                                                    |
| ----------------- | ---------------------------------------------------------- |
| `deployment.yaml` | Deployment da imagem web (nginx + bundle estatico)         |
| `service.yaml`    | Service na porta configurada                               |
| `ingress.yaml`    | Ingress (quando `ingress.enabled`)                         |
| `configmap.yaml`  | Variaveis publicas do bundle (`config`)                    |
| `hpa.yaml`        | HorizontalPodAutoscaler (quando `autoscaling.enabled`)     |
| `pdb.yaml`        | PodDisruptionBudget (quando `podDisruptionBudget.enabled`) |

Segredos **nao** entram no chart. Crie um Secret e aponte `existingSecret`:

```bash
kubectl create secret generic sentinela-secrets \
  --from-literal=VITE_SUPABASE_ANON_KEY='...'
helm install sentinela ./helm --set existingSecret=sentinela-secrets \
  --set existingSecretKeys={VITE_SUPABASE_ANON_KEY}
```

## Instalacao em cluster com internet

```bash
helm install sentinela ./helm \
  --set image.repository=ghcr.io/adm01-debug/sentinela-web \
  --set image.tag=15.0.0
```

## Instalacao air-gapped (sem internet)

1. Na máquina com internet, baixe o chart empacotado e a imagem:

```bash
helm package ./helm                     # gera sentinela-1.0.0.tgz
docker pull ghcr.io/adm01-debug/sentinela-web:15.0.0
docker save ghcr.io/adm01-debug/sentinela-web:15.0.0 -o sentinela-web.tar
```

2. Leve `sentinela-1.0.0.tgz` e `sentinela-web.tar` para a rede isolada.
3. No registry interno da rede isolada:

```bash
docker load -i sentinela-web.tar
docker tag ghcr.io/adm01-debug/sentinela-web:15.0.0 registry.local/sentinela/web:15.0.0
docker push registry.local/sentinela/web:15.0.0
```

4. Instale apontando para o registry interno:

```bash
helm install sentinela ./sentinela-1.0.0.tgz \
  --set image.repository=registry.local/sentinela/web \
  --set image.tag=15.0.0 \
  --set imagePullSecrets[0].name=regcred \
  --set existingSecret=sentinela-secrets \
  --set existingSecretKeys={VITE_SUPABASE_ANON_KEY} \
  --set ingress.hosts[0].host=sentinela.interno
```

O chart nao declara dependencias (`dependencies: []`), entao `helm install` a
partir do `.tgz` nao tenta baixar nada da internet.

## Verificacao

```bash
helm lint ./helm
helm template sentinela ./helm | kubectl apply --dry-run=server -f -
kubectl rollout status deploy/sentinela-sentinela
```
