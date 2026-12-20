# e00b-ci-build proofs

**HEAD**: 1ffc7ff
**Tree**: clean
**Shell**: /bin/sh
**Result**: 6 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `run build / as 7 variáveis de teste` | pass |
| C1 | `run build / build ok sem variáveis do ambiente` | pass |
| C2 | `run nosecret / ci sem secrets` | pass |
| C3 | `run pr / build do PR verde no head` | pass |
| Build | `pnpm typecheck` | pass |
| Build | `pnpm lint` | pass |

## Output

`Run build` - exit 0

```
as 7 variáveis de teste
build ok sem variáveis do ambiente
```

`Run nosecret` - exit 0

```
ci sem secrets
```

`Run pr` - exit 0

```
build do PR verde no head
```
