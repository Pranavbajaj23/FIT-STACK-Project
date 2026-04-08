/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Set `true` to skip the API and use mock fits (no backend). */
  readonly VITE_USE_MOCK?: string
  /** Override API origin (default: same origin, Vite dev proxy → Express). */
  readonly VITE_API_BASE?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
