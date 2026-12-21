# e02c-foto-fundadora proofs

**HEAD**: f844ef4
**Tree**: clean
**Shell**: /bin/sh
**Result**: 10 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `run unit / ✓ founder shows the photo of Luciana with its alt text` | pass |
| C1 | `run e2e / ✓ founder photo loads in the founder section` | pass |
| C6 | `run e2e / ✓ founder photo has no frame border or rounded corners and fades into the background` | pass |
| C2 | `run e2e / ✓ founder photo sits in the left column above the 24 on desktop` | pass |
| C3 | `run e2e / ✓ founder photo comes before the 24 and the quote on mobile` | pass |
| C4 | `run unit / ✓ founder keeps the 24 the quote the signature the bio and the button` | pass |
| C5 | `run unit / ✓ founder photo declares its size and loads lazily` | pass |
| Build | `pnpm build` | pass |
| Build | `pnpm typecheck` | pass |
| Build | `pnpm lint` | pass |

## Output

`Run unit` - exit 0

```
 ✓ src/components/home/blog.test.tsx > home blog > shows the three most recent with category reading time and the blog link 125ms
 ✓ src/components/home/modelos.test.tsx > home models > shows up to three featured models linking to their pages 116ms
 ✓ src/components/home/modelos.test.tsx > home models > shows the placeholders when the catalogue fails 13ms
 ✓ src/components/home/depoimentos.test.tsx > home testimonials > renders nothing without testimonials 3ms
 ✓ src/components/home/depoimentos.test.tsx > home testimonials > shows up to three with first name and city under quem já passou por aqui 104ms

 Test Files  4 passed (4)
      Tests  9 passed (9)
   Start at  12:37:24
   Duration  2.25s (environment 58%, setup 17%, import 12%, tests 11%, transform 2%)

    Isolate  4 workers spawned · ~764ms startup each (spawn + environment, per file)
             at least ~255ms faster with isolate: false — reuses workers across files instead of one per file

The plugin "vite-tsconfig-paths" is detected. Vite now supports tsconfig paths resolution natively via the resolve.tsconfigPaths option. You can remove the plugin and set resolve.tsconfigPaths: true in your Vite config instead.
```

`Run e2e` - exit 0

```
[WebServer]   details: 'TimeoutError: The operation was aborted due to timeout\n' +
[WebServer]     '    at node:internal/deps/undici/undici:15456:13\n' +
[WebServer]     '    at runNextTicks (node:internal/process/task_queues:64:5)\n' +
[WebServer]     '    at listOnTimeout (node:internal/timers:547:9)\n' +
[WebServer]     '    at process.processTimers (node:internal/timers:521:7)',
[WebServer]   hint: '',
[WebServer]   code: ''
[WebServer] }
[WebServer] settings: usando content/site.ts porque o banco falhou {
[WebServer]   message: 'TimeoutError: The operation was aborted due to timeout',
[WebServer]   details: 'TimeoutError: The operation was aborted due to timeout\n' +
[WebServer]     '    at node:internal/deps/undici/undici:15456:13',
[WebServer]   hint: '',
[WebServer]   code: ''
[WebServer] }
```
