# ez-call-cache-generate

> Cron de **cache warming** — popula chaves `app:*:active:*` no Redis a partir do MySQL local. Garantia que os outros serviços (api, server-ws, agent-ws, stats) tenham caches frescas em qualquer momento.

## O que faz

Lê tabelas do banco `ezcall` e materializa em chaves Redis com TTL controlado:

| Função | Origem (MySQL) | Destino (Redis) | Frequência |
|---|---|---|---|
| `loadPauses` | `pauses` | `app:Pause:active:<id>` | a cada 2h |
| `loadDepartments` | `departments` | `app:Department:active:<id>` | a cada 2h |
| `loadProjects` | `projects` | `app:Project:active:<id>` | a cada 2h |
| `loadExtensions` | `extensions` + Asterisk SIP | `app:Extension:active:<ext>` | a cada 1h (minuto 15) |
| `loadAgents` | `agents` + relações | `app:Agent:active:<extension>` | a cada 1h (minuto 15) |
| `loadLoggedAgents` | `events` (LOGIN ABERTO) | `app:Event:Agent:login:<ext>` | a cada 10min (5, 25, 35, 45, 55) |
| `loadPausedAgents` | `events` (PAUSA ABERTO) | `app:Event:Agent:pause:<ext>` | a cada 10min |
| **Full reload** | tudo acima | tudo | 1× por dia às **07:00** |

Na inicialização do container, faz **full reload** uma vez (`loadDataIntoCache()`).

## Como subir

Container `ez-call-cache-generate`. Está no `docker-compose-dev.yaml` (roda em dev e prod).

```bash
docker logs ez-call-cache-generate --tail 50 -f
# Procurar "Atualização X levou Yms" para confirmar saúde
```

## Arquitetura

```
              [ezcall MySQL]
                    │
                    │ SELECT * FROM agents/projects/...
                    ▼
   ┌──────────────────────────────────────────────────┐
   │            ez-call-cache-generate                 │
   │                                                    │
   │  node-cron com 4 schedules:                       │
   │   • 07:00 daily       → full reload               │
   │   • a cada 2h         → static data               │
   │   • minuto :15        → agents/extensions         │
   │   • :05,:25,:35,:45,:55 → events abertos          │
   │                                                    │
   │  Services (load):                                  │
   │   PauseService, ProjectService, DepartmentService │
   │   ExtensionService, AgentService                  │
   │   LoggedAgentService, PausedAgentService          │
   │                                                    │
   │  Cada service: SELECT MySQL → SET Redis           │
   │                                                    │
   │  measurePerformance(fn, name): log do tempo gasto │
   └──────────────────────────────────────────────────┘
                    │
                    │ SET / EXPIRE
                    ▼
              [Redis app:*:active:*]
                    │
                    ▼
        [Consumidores: api, server-ws,
         agent-ws, agent-events, stats]
```

## Por que existe

Sem este serviço, **cada consumer teria que fazer fallback ao banco em todo cache miss**. Centralizar a refresh aqui evita:

- N consumidores correndo a mesma query MySQL paralelamente
- Caches dessincronizadas (ex: api atualiza, mas agent-events ainda vê stale)
- Lógica de invalidação espalhada por todo lado

**Implicação para os consumidores:** podem assumir que o cache **está válido** até X minutos atrás (definidos por essas crons). Se precisar de dado mais fresco que isso, fazer fallback ao banco — vide `Agent::checkAgentCacheActive` na API que **agora tem fallback** depois do bug 2026-05-19.

## ENV vars

Apenas Redis + MySQL local:

- `REDIS_*` (HOST/PORT/USER/PASS)
- Variáveis do MySQL local (DB_*) — vide [src/config/](src/config/)

## Estrutura

```
src/
├── index.js              # bootstrap + 4 crons + load inicial
├── helpers/
│   └── logger.js
├── libs/
│   └── Cache.js          # wrapper Redis
├── models/               # Sequelize models (Agent, Project, etc)
└── services/             # 1 arquivo por entidade que carrega
    ├── AgentService.js
    ├── DepartmentService.js
    ├── ExtensionService.js
    ├── LoggedAgentService.js
    ├── PausedAgentService.js
    ├── PauseService.js
    └── ProjectService.js
```

Cada `<X>Service.load()` segue padrão:
1. SELECT no MySQL via Sequelize
2. Para cada row: monta payload + `Cache.set("app:<X>:active:<id>", payload)` com TTL

## Inconsistência conhecida

- Usa `ioredis@5` (não `redis@4`). Maioria dos outros serviços usa `redis@4`. Não unificar sem alinhamento.
- `perf_hooks@0.0.1` nas deps é redundante (Node já tem nativo). Removível.

## Crons em conflito de minuto

Note que **minuto :15** roda `loadAgents` + `loadExtensions` enquanto **minuto :5,:25,:35,:45,:55** rodam `loadLoggedAgents` + `loadPausedAgents`. **Nenhum conflito real** (querys diferentes, chaves diferentes). Mas se você adicionar uma nova cron, evite minutos `:00,:05,:15,:25,:35,:45,:55` para não competir com Promise.all atuais.

## Falhas e impacto

Se este serviço cair:
- Caches param de refresh
- Após o TTL (não está visível, mas provável 1h por convenção), caches expiram → consumidores precisam fallback ao banco
- Impacto: **lentidão**, não bug funcional (assumindo que os consumidores têm fallback correto)

Se este serviço sobe **com banco MySQL caído**:
- `loadDataIntoCache()` rejeita → `process.exit(1)` na linha 198
- Container reinicia (restart: always)
- Loop até MySQL voltar

## Quando mexer aqui

- Adicionar nova entidade ao cache → criar `<X>Service.js` em `src/services/`, importar em `index.js`, adicionar à cron apropriada
- Mudar frequência de uma cron → editar a string cron na linha relevante de `index.js`
- Debug "cache stale" → ver logs do último ciclo: `docker logs ez-call-cache-generate --tail 50 | grep "Atualização"`. Tempo > 5s em qualquer cron sugere problema de banco.

## Validação rápida

```bash
# Confirmar chaves no Redis após boot
docker exec ez-call-redis redis-cli -a "$PASS" --scan --pattern "app:Agent:active:*" | wc -l
# Deve retornar > 0 (número de agentes ativos)
```

Relacionado: [v2/CLAUDE.md](../CLAUDE.md), [ez-call-api/CLAUDE.md](../ez-call-api/CLAUDE.md) (consumidor primário das caches), [ez-call-stats/CLAUDE.md](../ez-call-stats/CLAUDE.md) (consome `app:Agent:active:*` + `app:Extension:active:*` para classificar projects vs departments).
