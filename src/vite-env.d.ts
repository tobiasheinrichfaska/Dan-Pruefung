/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Rückmelde-Adresse; wird nur beim Bauen gesetzt (GitHub-Variable), nie im Repo. */
  readonly VITE_RUECKMELDE_ADRESSE?: string;
}
