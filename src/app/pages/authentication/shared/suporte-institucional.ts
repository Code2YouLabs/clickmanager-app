export function canalSuporteInstitucional(documento: Document): string | null {
  const valor = documento.querySelector<HTMLMetaElement>('meta[name="clickmanager-suporte-url"]')?.content;
  if (!valor) return null;
  try {
    const url = new URL(valor);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}
