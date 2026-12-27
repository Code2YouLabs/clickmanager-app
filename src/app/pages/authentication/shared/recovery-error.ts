export function mensagemFalhaRecuperacao(status: number | undefined, fallback: string): string {
  switch (status) {
    case 429:
      return 'Muitas tentativas. Aguarde alguns minutos e tente novamente.';
    case 503:
      return 'O serviço está temporariamente indisponível. Tente novamente mais tarde.';
    case 403:
      return 'Não foi possível validar a solicitação. Tente novamente.';
    case 412:
      return 'Abra o ClickManager em um navegador atualizado para continuar.';
    default:
      return fallback;
  }
}
