/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

interface ImportMetaEnv {
  readonly VITE_APP_BASE_VERSION?: string;
  readonly VITE_APP_BUILT_AT?: string;
  readonly VITE_APP_CHANNEL?: string;
  readonly VITE_APP_COMMIT_SHA?: string;
  readonly VITE_APP_DATE_CODE?: string;
  readonly VITE_APP_DEPLOYMENT_ID?: string;
  readonly VITE_APP_SEQUENCE?: string;
  readonly VITE_APP_VERSION?: string;
  readonly VITE_LOCAL_DEV_ADMIN_EMAIL?: string;
  readonly VITE_LOCAL_DEV_ADMIN_PASSWORD?: string;
  readonly VITE_LOCAL_DEV_USER_EMAIL?: string;
  readonly VITE_LOCAL_DEV_USER_PASSWORD?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
