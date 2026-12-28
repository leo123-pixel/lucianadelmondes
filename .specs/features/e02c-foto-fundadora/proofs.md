# e02c-foto-fundadora proofs

**HEAD**: 02fcf4c
**Tree**: clean
**Shell**: /bin/sh
**Result**: 9 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `run e2e / ✓ a clinica shows the photo of Luciana in the frame of the capture` | pass |
| C2 | `run e2e / ✓ a clinica photo fills the frame and loads first` | pass |
| C3 | `run e2e / ✓ a clinica photo fills the frame and loads first` | pass |
| C4 | `run unit / ✓ founder on the home shows no photo` | pass |
| C4 | `run unit / ✓ founder keeps the 24 the quote the signature the bio and the button` | pass |
| C4 | `run e2e / ✓ home founder section shows no photo` | pass |
| Build | `pnpm build` | pass |
| Build | `pnpm typecheck` | pass |
| Build | `pnpm lint` | pass |

## Output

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

`Run unit` - exit 0

```
RUN  v5.1.2 /home/user/lucianadelmondes

 ✓ src/components/home/fundadora.test.tsx > home fundadora > founder on the home shows no photo 35ms
 ✓ src/components/home/fundadora.test.tsx > home fundadora > founder keeps the 24 the quote the signature the bio and the button 62ms

 Test Files  1 passed (1)
      Tests  2 passed (2)
   Start at  12:55:22
   Duration  1.01s (environment 65%, setup 17%, tests 11%, import 3%, transform 3%)

The plugin "vite-tsconfig-paths" is detected. Vite now supports tsconfig paths resolution natively via the resolve.tsconfigPaths option. You can remove the plugin and set resolve.tsconfigPaths: true in your Vite config instead.
```
