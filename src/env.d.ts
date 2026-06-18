/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string;
  readonly VITE_API_KEY: string;
  readonly VITE_GRUPLAC_BASE_URL: string;
  readonly VITE_API_TIMEOUT: string;
  readonly VITE_AUTH_ENDPOINT: string;
  readonly VITE_REFRESH_TOKEN_ENDPOINT: string;
  readonly VITE_ENABLE_MOCK_DATA: string;
  // External platform base URLs
  readonly VITE_ORCID_BASE_URL: string;
  readonly VITE_SCOPUS_BASE_URL: string;
  readonly VITE_WOS_BASE_URL: string;
  readonly VITE_CVLAC_BASE_URL: string;
  readonly VITE_OPENALEX_BASE_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
