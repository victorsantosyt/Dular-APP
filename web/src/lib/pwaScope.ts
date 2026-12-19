import { AsyncLocalStorage } from "node:async_hooks";
// Somente a requisição do PWA. Nunca altera as variáveis globais.
export const pwaPreview = new AsyncLocalStorage<boolean>();
