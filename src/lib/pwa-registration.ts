import { registerSW } from "virtual:pwa-register";

export type RegisterServiceWorkerOptions = Parameters<typeof registerSW>[0];
export type UpdateServiceWorker = ReturnType<typeof registerSW>;

export function registerAppServiceWorker(options?: RegisterServiceWorkerOptions): UpdateServiceWorker {
  if (!import.meta.env.PROD) {
    return async () => undefined;
  }

  return registerSW(options);
}
