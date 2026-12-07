/**
 * Personalização das demos pelo nome do escritório:
 *   /demonstracoes/coleta/?escritorio=Contabilidade%20Silva
 * O nome é tratado como texto (textContent), nunca como HTML.
 */
const DEFAULT = 'Contábil Exemplo';

export function getOfficeName(): string {
  const raw = new URLSearchParams(location.search).get('escritorio') ?? '';
  const name = raw.replace(/\s+/g, ' ').trim().slice(0, 60);
  return name || DEFAULT;
}

export function applyOfficeName(): string {
  const name = getOfficeName();
  document.querySelectorAll<HTMLElement>('[data-escritorio]').forEach((el) => {
    el.textContent = name;
  });
  // Mantém o parâmetro ao navegar entre demonstrações.
  const q = new URLSearchParams(location.search).get('escritorio');
  if (q) {
    document.querySelectorAll<HTMLAnchorElement>('a[data-keep-query]').forEach((a) => {
      const u = new URL(a.href, location.origin);
      u.searchParams.set('escritorio', q);
      a.href = u.pathname + u.search;
    });
  }
  return name;
}

export const sleep = (ms: number) =>
  new Promise<void>((r) => setTimeout(r, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms));

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, string> = {},
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (text !== undefined) node.textContent = text;
  return node;
}

export function nowHM(): string {
  return new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}
