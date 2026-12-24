import { MobileTotalBarComponent } from 'src/app/components/mobile-total-bar/mobile-total-bar.component';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MOBILE_FOUNDATION_QUERY } from 'src/app/shared/responsive/mobile-foundation';
import { Subject, takeUntil } from 'rxjs';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ToastrService } from 'ngx-toastr';
import { distinctUntilChanged, filter, forkJoin } from 'rxjs';
import { BillingService } from '../services/billing.service';
import { BillingStateService } from '../services/billing-state.service';
import { AuthService } from 'src/app/services/auth.service';
import { Usuario } from 'src/app/models/usuario/usuario.model';
import { BillingAccessResponse, HistoricoComercial } from 'src/app/models/billing-access.model';
import { PageCardComponent } from 'src/app/components/page-card/page-card.component';
import { SectionCardComponent } from 'src/app/components/section-card/section-card.component';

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
  billingAccess: BillingAccessResponse | null = null;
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
      comercial: this.billingService.historicoComercial(pagina),
    }).pipe(takeUntil(this.destroy$)).subscribe({
      next: ({ comercial, access }) => {
        this.comercial = comercial;
        this.paginaComercial = pagina;
        this.billingAccess = access;
        this.billingState.setFromResponse(access);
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

  get pageHeaderActionLabel(): string | undefined {
    if (!this.comercial || this.comercial.conciliacaoLegada || this.acessoNegado || this.loading || this.error) {
      return undefined;
    }
    return this.comercial.compraPendente ? 'Consultar compra' : 'Consultar ofertas';
  }

  irParaPlanos(): void {
    if (this.comercial?.compraPendente) {
      this.conferirCompra(this.comercial.compraPendente);
      return;
    }
    this.router.navigate(['/billing/pagamento']);
  }
}
