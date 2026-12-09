import { MobileTotalBarComponent } from 'src/app/components/mobile-total-bar/mobile-total-bar.component';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MOBILE_FOUNDATION_QUERY } from 'src/app/shared/responsive/mobile-foundation';
import { Subject, takeUntil } from 'rxjs';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ToastrService } from 'ngx-toastr';
import { distinctUntilChanged, filter, forkJoin, map, switchMap } from 'rxjs';
import { BillingService } from '../services/billing.service';
import { BillingStateService } from '../services/billing-state.service';
import { AuthService } from 'src/app/services/auth.service';
import { Usuario } from 'src/app/models/usuario/usuario.model';
import { BillingAccessResponse, HistoricoComercial } from 'src/app/models/billing-access.model';
import { PageCardComponent } from 'src/app/components/page-card/page-card.component';
import { SectionCardComponent } from 'src/app/components/section-card/section-card.component';
import { MetricCardComponent, MetricCardAccent } from 'src/app/components/metric-card/metric-card.component';
import { DataTableComponent } from 'src/app/components/data-table/data-table.component';
import { DataTableCellDirective } from 'src/app/components/data-table/data-table-cell.directive';
import { DataTableItemDirective } from 'src/app/components/data-table/data-table-item.directive';
import { DataTableColumn, DataTableEmptyState } from 'src/app/components/data-table/data-table.models';

interface Pagamento {
  id: number;
  valor: number;
  status: string;
  criadoEm: string;
  confirmadoEm?: string;
  referenciaExterna?: string;
  invoiceUrl?: string;
}

@Component({
  selector: 'app-minha-assinatura',
  standalone: true,
  imports: [MobileTotalBarComponent,
    CommonModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    DatePipe,
    CurrencyPipe,
    PageCardComponent,
    SectionCardComponent,
    MetricCardComponent,
    DataTableComponent,
    DataTableCellDirective,
    DataTableItemDirective,
  ],
  templateUrl: './minha-assinatura.component.html',
  styleUrls: ['./minha-assinatura.component.scss']
})
export class MinhaAssinaturaComponent implements OnInit, OnDestroy {
  isMobile = false;
  private readonly destroy$ = new Subject<void>();
  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }
  loading = true;
  error: string | null = null;
  resumo: any = null;
  billingAccess: BillingAccessResponse | null = null;
  pagamentos: Pagamento[] = [];
  comercial: HistoricoComercial | null = null;
  paginaComercial = 0;

  readonly origensComerciais: Record<string, string> = {
    EXPERIMENTACAO: 'Experimentação', PAGA: 'Compra paga', ISENCAO: 'Isenção',
    CONCESSAO: 'Concessão', LEGADA: 'Cobertura legada',
  };
  readonly situacoesComerciais: Record<string, string> = {
    REGULAR: 'Regular', TOLERANCIA: 'Em tolerância', BLOQUEADO: 'Bloqueado',
    ATUAL: 'Vigente', FUTURA: 'Futura', FUTURO: 'Futuro', ENCERRADA: 'Encerrada',
    INTENCAO: 'Compra iniciada', EMISSAO_INDETERMINADA: 'Emissão em conciliação',
    EMITIDA: 'Aguardando confirmação', CONFIRMADA: 'Confirmada', CANCELADA: 'Cancelada',
    VENCIDA: 'Vencida', ESTORNADA: 'Estornada', EM_DISPUTA: 'Em disputa',
  };

  get podeAvancarHistorico(): boolean {
    return !!(this.comercial?.contratacoes.temProxima || this.comercial?.pagamentos.temProxima || this.comercial?.pagamentosLegados.temProxima);
  }

  conferirCompra(paymentReference: string): void {
    sessionStorage.setItem('billing_checkout_pending', JSON.stringify({ paymentReference }));
    void this.router.navigate(['/billing/return']);
  }

  usuario?: Usuario | null;
  acessoNegado = false;
  resumoCarregado = false;
  private carregandoResumo = false;

  readonly pagamentoColumns: DataTableColumn<Pagamento>[] = [
    { key: 'valor', label: 'Valor', width: '128px' },
    { key: 'forma', label: 'Forma', width: '140px' },
    { key: 'criado', label: 'Criado', width: '120px' },
    { key: 'confirmado', label: 'Confirmado', width: '130px' },
    { key: 'status', label: 'Status', width: '170px' },
    { key: 'referencia', label: 'Referência' },
    { key: 'link', label: 'Link', width: '160px' },
  ];

  readonly historicoEmptyState: DataTableEmptyState = {
    title: 'Nenhum pagamento encontrado.',
    description: 'As cobranças geradas para esta assinatura aparecerão aqui.',
  };

  constructor(
    private billingService: BillingService,
    private billingState: BillingStateService,
    private authService: AuthService,
    private toastr: ToastrService,
    private router: Router,
    breakpoints?: BreakpointObserver
  ) {
    breakpoints?.observe(MOBILE_FOUNDATION_QUERY).pipe(takeUntil(this.destroy$)).subscribe(state => this.isMobile = state.breakpoints[MOBILE_FOUNDATION_QUERY] ?? state.matches);}

  ngOnInit(): void {
    this.authService.usuario$.pipe(
      filter((u): u is Usuario => !!u),
      distinctUntilChanged((a, b) => a.id === b.id && a.proprietario === b.proprietario),
      takeUntil(this.destroy$),
    ).subscribe(u => {
      this.usuario = u;
      this.acessoNegado = !u?.proprietario;

       if (this.acessoNegado) {
         this.loading = false;
         this.error = null;
         return;
       }

       if (!this.resumoCarregado) {
         this.resumoCarregado = true;
         this.carregarResumo();
       }
    });
  }

  carregarResumo(pagina = this.paginaComercial): void {
    if (this.carregandoResumo || this.acessoNegado) return;
    this.carregandoResumo = true;
    this.loading = true;
    this.error = null;
    forkJoin({
      access: this.billingService.obterStatus(),
      dados: this.billingService.modoCheckout().pipe(switchMap(modo => modo.jornadaComercial
        ? this.billingService.historicoComercial(pagina).pipe(map(comercial => ({ comercial, resumo: null })))
        : this.billingService.resumoAssinatura().pipe(map(resumo => ({ resumo, comercial: null }))))),
    }).pipe(takeUntil(this.destroy$)).subscribe({
      next: ({ dados: { resumo, comercial }, access }) => {
        this.comercial = comercial;
        this.paginaComercial = pagina;
        this.billingAccess = access;
        this.billingState.setFromResponse(access);
        this.resumo = resumo;
        this.pagamentos = this.ordenarPagamentos(resumo?.pagamentos || []);
        this.loading = false;
        this.carregandoResumo = false;
      },
      error: () => {
        this.toastr.error('Não foi possível carregar a assinatura.');
        this.error = 'Não foi possível carregar a assinatura.';
        this.resumoCarregado = false;
        this.loading = false;
        this.carregandoResumo = false;
      }
    });
  }

  private ordenarPagamentos(pagamentos: Pagamento[]): Pagamento[] {
    return [...pagamentos].sort((a, b) => {
      const aPending = this.statusPendente(a.status) ? 1 : 0;
      const bPending = this.statusPendente(b.status) ? 1 : 0;
      if (aPending !== bPending) return bPending - aPending;
      return new Date(b.criadoEm).getTime() - new Date(a.criadoEm).getTime();
    });
  }

  abrirLink(url?: string): void {
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }

  podeAbrirCobranca(pagamento: Pagamento): boolean {
    return !!pagamento.invoiceUrl && this.statusPendente(pagamento.status);
  }

  statusPendente(status?: string): boolean {
    return (status || '').toUpperCase() === 'PENDENTE';
  }

  getStatusClass(status?: string): string {
    const s = (status || '').toUpperCase();
    if (s === 'PENDENTE') return 'status-warning';
    if (s === 'APROVADO') return 'status-success';
    if (s === 'RECUSADO' || s === 'CANCELADO' || s === 'ESTORNADO' || s === 'CHARGEBACK') return 'status-error';
    return 'status-neutral';
  }

  getStatusLabel(status?: string): string {
    const s = (status || '').toUpperCase();
    if (s === 'PENDENTE') return 'Pendente';
    if (s === 'APROVADO') return 'Aprovado';
    if (s === 'RECUSADO') return 'Recusado';
    if (s === 'CANCELADO') return 'Cancelado';
    if (s === 'ESTORNADO') return 'Estornado';
    if (s === 'CHARGEBACK') return 'Chargeback';
    return status || '—';
  }

  isPendingRow(p: Pagamento): boolean {
    return this.statusPendente(p.status);
  }

  pagamentoRowClass(p: Pagamento): string {
    return this.isPendingRow(p) ? 'assinatura-payment-status assinatura-payment-status--pending' : 'assinatura-payment-status';
  }

  get beneficios(): string[] {
    const raw = this.resumo?.beneficiosJson;
    if (!raw) return [];
    if (Array.isArray(raw)) return raw;
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  get limites(): string[] {
    const raw = this.resumo?.limitesJson;
    if (!raw) return [];
    if (Array.isArray(raw)) return raw;
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
      if (typeof parsed === 'object' && parsed !== null) {
        return Object.entries(parsed).map(([k, v]) => `${k}: ${v}`);
      }
      return [];
    } catch {
      return [];
    }
  }

  get emTrial(): boolean {
    const status = (this.resumo?.status || '').toString().toUpperCase();
    return status.includes('TRIAL');
  }

  get podeTrocarPlano(): boolean {
    return this.usuario?.proprietario === true;
  }

  get ctaPlanoLabel(): string {
    return this.emTrial ? 'Escolher plano' : 'Trocar plano';
  }

  get pageHeaderActionLabel(): string | undefined {
    if (this.comercial?.conciliacaoLegada) return undefined;
    if (this.comercial && !this.acessoNegado && !this.loading && !this.error) {
      return this.comercial.compraPendente ? 'Consultar compra' : 'Consultar ofertas';
    }
    return this.podeTrocarPlano && !this.acessoNegado ? this.ctaPlanoLabel : undefined;
  }

  get metricas(): Array<{ label: string; value: string; detail: string; icon: string; accent: MetricCardAccent }> {
    return [
      {
        label: 'Status',
        value: this.resumo?.status || '-',
        detail: this.situacaoAssinatura,
        icon: this.statusAssinatura.includes('TRIAL') ? 'clock' : 'circle-check',
        accent: this.statusAssinatura === 'INADIMPLENTE' ? 'warning' : (this.statusAssinatura === 'ATIVA' ? 'success' : 'primary'),
      },
      {
        label: 'Próxima cobrança',
        value: this.resumo?.proximaCobrancaEm ? this.formatarData(this.resumo.proximaCobrancaEm) : '—',
        detail: this.dueLabel || 'Sem aviso de vencimento',
        icon: 'calendar-dollar',
        accent: this.mostrarAlertaCobranca ? 'warning' : 'neutral',
      },
      {
        label: 'Valor',
        value: this.formatarMoeda(this.resumo?.valor),
        detail: this.resumo?.periodicidade || 'Periodicidade não informada',
        icon: 'cash',
        accent: 'primary',
      },
      {
        label: 'Cliente desde',
        value: this.resumo?.clienteDesde ? this.formatarData(this.resumo.clienteDesde) : '—',
        detail: this.resumo?.emailCobranca || 'E-mail de cobrança não informado',
        icon: 'user-check',
        accent: 'neutral',
      },
    ];
  }

  formatarData(value?: string | null): string {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return new Intl.DateTimeFormat('pt-BR').format(date);
  }

  formatarMoeda(value: number | string | null | undefined): string {
    const amount = typeof value === 'number' ? value : Number(value ?? 0);
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: this.resumo?.moeda || 'BRL',
    }).format(Number.isFinite(amount) ? amount : 0);
  }

  get mostrarAlertaCobranca(): boolean {
    return this.billingAccess?.warning === true || this.billingAccess?.allowed === false;
  }

  get alertTitle(): string {
    if (this.billingAccess?.allowed === false) return 'Assinatura suspensa';
    if (this.statusAssinatura === 'INADIMPLENTE') return 'Pagamento pendente';
    return 'Cobrança próxima';
  }

  get alertSubtitle(): string {
    if (this.billingAccess?.allowed === false) return 'Regularize agora para reativar o acesso ao sistema.';
    return 'Regularize para evitar bloqueio de acesso.';
  }

  get urgencyBadge(): string {
    return this.dueLabel || 'Atenção de cobrança';
  }

  get dueLabel(): string | null {
    const hasDiasField = !!this.resumo && (
      Object.prototype.hasOwnProperty.call(this.resumo, 'diasVencimento') ||
      Object.prototype.hasOwnProperty.call(this.resumo, 'diasVencidos')
    );

    if (hasDiasField) {
      const diasResumoRaw = this.resumo?.diasVencimento ?? this.resumo?.diasVencidos;
      if (diasResumoRaw === null || diasResumoRaw === undefined || diasResumoRaw === '') {
        return null;
      }
      const parsed = typeof diasResumoRaw === 'number' ? diasResumoRaw : Number(diasResumoRaw);
      return Number.isFinite(parsed) ? this.billingState.formatDaysLabel(Math.trunc(parsed)) : null;
    }

    return this.billingState.formatDaysLabel(this.billingAccess?.days);
  }

  get statusAssinatura(): string {
    return (this.resumo?.status || '-').toString().toUpperCase();
  }

  get situacaoAssinatura(): string {
    if (this.dueLabel) return this.dueLabel;
    if (this.statusAssinatura === 'ATIVA') return 'Assinatura ativa e regular';
    if (this.statusAssinatura === 'INADIMPLENTE') return 'Pagamento pendente de regularização';
    if (this.statusAssinatura.includes('TRIAL')) return 'Período de teste em andamento';
    return 'Verifique os dados de cobrança da assinatura';
  }

  get classeStatus(): string {
    if (this.statusAssinatura === 'ATIVA') return 'status-ok';
    if (this.statusAssinatura.includes('TRIAL')) return 'status-trial';
    if (this.statusAssinatura === 'INADIMPLENTE') return 'status-alerta';
    if (this.billingAccess?.allowed === false) return 'status-bloqueado';
    return 'status-neutro';
  }

  get mostrarAcaoRegularizacao(): boolean {
    if (!this.usuario?.proprietario) return false;
    return this.mostrarAlertaCobranca || this.statusAssinatura === 'INADIMPLENTE';
  }

  irParaPlanos(): void {
    if (this.comercial?.compraPendente) {
      this.conferirCompra(this.comercial.compraPendente);
      return;
    }
    this.router.navigate(['/billing/pagamento']);
  }
}
