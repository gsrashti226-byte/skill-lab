export const APP_CONFIG = {
  appName: import.meta.env.VITE_APP_NAME?.trim() || 'PYQ Analyser',
  appTagline:
    import.meta.env.VITE_APP_TAGLINE?.trim() ||
    'Previous Year Question Intelligence',
  defaultExamId: import.meta.env.VITE_DEFAULT_EXAM_ID?.trim() || 'jee-main',
  storageKey:
    import.meta.env.VITE_STORAGE_KEY?.trim() || 'pyq_analyser_workspace_v1',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL?.trim() || '',
} as const;
