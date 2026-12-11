// A página é servida e configurada pelo mesmo proxy HTTPS que encaminha a API.
export const identidadeErpIsolada = typeof document !== 'undefined'
  && document.querySelector('meta[name="clickmanager-identidade-erp"]')?.getAttribute('content') === 'isolada';
