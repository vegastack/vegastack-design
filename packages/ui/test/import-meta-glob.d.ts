// Vite's eager `import.meta.glob`, as the browser tests use it (chart-check, the markdown corpus).
interface ImportMeta {
  glob: <T>(pattern: string, options: { eager: true }) => Record<string, T>;
}
