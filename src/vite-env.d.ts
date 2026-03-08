/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_LOCAL_DEV_ADMIN_EMAIL?: string;
  readonly VITE_LOCAL_DEV_ADMIN_PASSWORD?: string;
  readonly VITE_LOCAL_DEV_USER_EMAIL?: string;
  readonly VITE_LOCAL_DEV_USER_PASSWORD?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
