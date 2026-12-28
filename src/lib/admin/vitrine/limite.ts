/**
 * O maior envio que o servidor lê, em bytes: a foto de até 4 MB e o resto do formulário,
 * abaixo dos 4,5 MB que a Vercel aceita. Sem importações: o `next.config.ts` também usa.
 */
export const LIMITE_DO_ENVIO = Math.floor(4.4 * 1024 * 1024);
