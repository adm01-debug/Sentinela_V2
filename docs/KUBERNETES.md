# Kubernetes Deployment

> **Nao e o deploy de producao.** A producao roda o front na Vercel e o banco no Supabase. Os
> manifests deste repositorio existem como base para um deploy on-premises/air-gapped que ainda nao
> aconteceu - ver `docs/agentes/deploy-infra.md`.

## Estado real dos artefatos

| Artefato     | O que existe                                                                                               | O que falta para funcionar                                                                                                                                             |
| ------------ | ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `helm/`      | `Chart.yaml`, `values.yaml`, `values-staging.yaml`, `values-prod.yaml`, `templates/_helpers.tpl`           | **nenhum template de recurso** (`deployment.yaml`, `service.yaml`, etc.) - `helm install` nao cria nada                                                                |
| `k8s/`       | 8 manifests: `namespace`, `configmap`, `secrets-example`, `deployment`, `service`, `ingress`, `hpa`, `pdb` | imagem `sentinela/web:latest` nao esta publicada em registry nenhum e nenhum workflow aplica os manifests                                                              |
| `terraform/` | `main.tf`, `variables.tf`                                                                                  | `module "vpc"`/`module "ecs"` apontam para `./modules/`, que **nao existe**; a sintaxe de modulo com `;` na mesma linha nao e HCL valido, entao `terraform init` falha |

## Deploy previsto

Quando o chart tiver templates e a imagem estiver em um registry, o comando sera:

```bash
helm install sentinela ./helm -f helm/values-prod.yaml
```

Hoje esse comando **nao** cria recurso algum.

## Caminho alternativo que funciona hoje

Container unico ja provado com build real (ver `docs/DOCKER.md`):

```bash
docker build -t sentinela .
docker run -p 8080:80 sentinela
```
