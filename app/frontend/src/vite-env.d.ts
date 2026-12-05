/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly SOURCE_JA_LABEL: string;
  readonly ENTITY_JA_LABEL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
