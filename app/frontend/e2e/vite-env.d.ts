/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SOURCE_JA_LABEL: string;
  readonly VITE_SOURCE_OPTION_NAME: string;
  readonly VITE_ENTITY_JA_LABEL: string;
  readonly VITE_ENTITY_OPTION_NAME: string;
  readonly BASE_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
