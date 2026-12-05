/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_SOURCE_JA_LABEL: string;
  readonly VITE_ENTITY_JA_LABEL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
