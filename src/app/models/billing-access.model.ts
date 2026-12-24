export interface BillingAccessResponse {
  allowed: boolean;
  jornadaComercial?: boolean;
  warning?: boolean;
  type?: 'NONE' | 'PRE_DUE' | 'POST_DUE' | 'BLOCKED' | string;
  diasVencimento?: number;
  diasVencidos?: number;
  days?: number;
  message?: string;
  expiresAt?: string | null;
  checkoutUrl?: string | null;
  statusAssinatura?: string | null;
  empresaId?: number | null;
  planoId?: number | null;
  proprietario?: boolean | null;
  returnUrl?: string;
}

export interface ErrorResponseWithBilling {
  status: number;
  error: string;
  message: string;
  path: string;
  billing?: BillingAccessResponse;
}

export interface CheckoutResponse {
  provider: 'ASAAS' | 'MERCADOPAGO' | string;
  paymentId?: string;
  initPoint?: string;
  invoiceUrl?: string;
  paymentReference?: string;
  originalValue?: number | null;
  finalValue?: number | null;
  originalValueCentavos?: number | null;
  finalValueCentavos?: number | null;
  requiresPayment?: boolean;
  benefitApplied?: boolean;
  benefitCode?: string | null;
  message?: string | null;
  confirmationMode?: 'PAYMENT_CONFIRMED' | 'PARTIAL_BENEFIT' | 'BENEFIT_EXEMPTION' | 'ALREADY_REGULAR' | string;
  outcome?: 'PAYMENT_REQUIRED' | 'BENEFIT_APPLIED' | 'ALREADY_REGULAR' | string;
}

export interface OfertaComercial {
  planoId: number;
  nome: string;
  valorOriginal: number;
  valorFinal: number;
  moeda: string;
  meses: number;
  tolerancia: number;
  aplicacaoBeneficioId: number | null;
  codigoBeneficio: string | null;
}

export interface CotacaoComercial {
  oferta: OfertaComercial;
  versaoOferta: string;
  pagamentoDisponivel: boolean;
}

export type AceiteComercial = Pick<OfertaComercial,
  'planoId' | 'aplicacaoBeneficioId' | 'valorFinal' | 'moeda' | 'meses' | 'tolerancia'> & { chave: string; versaoOferta: string };

export interface CompraComercial {
  id: string;
  oferta: OfertaComercial;
  estado: string;
  criadaEm: string;
  requerConciliacao: boolean;
}

export interface ContratacaoComercial {
  id: number;
  compra: CompraComercial | null;
  origem: string;
  inicio: string;
  fimExclusivo: string;
  tolerancia: number;
  fase: string;
}

interface PaginaComercial<T> {
  itens: T[];
  pagina: number;
  temProxima: boolean;
}

export interface HistoricoComercial {
  compraPendente: string | null;
  contratacoes: PaginaComercial<ContratacaoComercial>;
  pagamentos: PaginaComercial<CompraComercial>;
  pagamentosLegados: PaginaComercial<{
    id: number;
    valor: number | null;
    estado: string;
    criadoEm: string | null;
    confirmadoEm: string | null;
  }>;
  acesso: {
    estado: 'REGULAR' | 'TOLERANCIA' | 'BLOQUEADO';
    origens: string[];
    ultimoDiaRegular: string | null;
    ultimoDiaTolerado: string | null;
  };
  conciliacaoLegada: boolean;
  experimentacao: { inicio: string; fimExclusivo: string; fase: string } | null;
}
