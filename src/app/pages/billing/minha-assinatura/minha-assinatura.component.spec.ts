import { BreakpointObserver } from '@angular/cdk/layout';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { provideRouter, Router } from '@angular/router';
import { TablerIconsModule } from 'angular-tabler-icons';
import * as TablerIcons from 'angular-tabler-icons/icons';
import { ToastrService } from 'ngx-toastr';
import { Subject, of, throwError } from 'rxjs';
import { AuthService } from 'src/app/services/auth.service';
import { BillingAccessResponse, HistoricoComercial } from 'src/app/models/billing-access.model';
import { BillingService } from '../services/billing.service';
import { BillingStateService } from '../services/billing-state.service';
import { MinhaAssinaturaComponent } from './minha-assinatura.component';

describe('MinhaAssinaturaComponent', () => {
  let fixture: ComponentFixture<MinhaAssinaturaComponent>;
  let component: MinhaAssinaturaComponent;
  let usuario$: Subject<any>;
  let billingService: jasmine.SpyObj<BillingService>;
  let billingState: jasmine.SpyObj<BillingStateService>;
  let router: Router;
  let toastr: jasmine.SpyObj<ToastrService>;

  const access: BillingAccessResponse = {
    allowed: true,
    warning: false,
    days: -4,
    expiresAt: '2026-10-03',
  };

  const historico: HistoricoComercial = {
    compraPendente: null,
    contratacoes: { itens: [], pagina: 0, temProxima: false },
    pagamentos: { itens: [], pagina: 0, temProxima: false },
    pagamentosLegados: {
      itens: [{ id: 1, valor: 20, estado: 'APROVADO', criadoEm: '2026-09-29', confirmadoEm: '2026-09-29' }],
      pagina: 0,
      temProxima: false,
    },
    acesso: { estado: 'REGULAR', origens: ['EXPERIMENTACAO'], ultimoDiaRegular: null, ultimoDiaTolerado: null },
    conciliacaoLegada: false,
    experimentacao: { fase: 'ATUAL', inicio: '2026-10-01', fimExclusivo: '2026-10-21' },
  };

  beforeAll(() => registerLocaleData(localePt));

  function setup(dados = historico): void {
    usuario$ = new Subject<any>();
    billingService = jasmine.createSpyObj<BillingService>('BillingService', ['historicoComercial', 'obterStatus']);
    billingState = jasmine.createSpyObj<BillingStateService>('BillingStateService', ['setFromResponse', 'formatDaysLabel']);
    toastr = jasmine.createSpyObj<ToastrService>('ToastrService', ['error']);

    billingService.historicoComercial.and.returnValue(of(dados));
    billingService.obterStatus.and.returnValue(of(access));
    billingState.formatDaysLabel.and.callFake((days?: number | null) => {
      if (typeof days !== 'number') return null;
      if (days > 0) return `Venceu há ${days} dias`;
      if (days === 0) return 'Vence hoje';
      return `Vence em ${Math.abs(days)} dias`;
    });

    TestBed.configureTestingModule({
      imports: [MinhaAssinaturaComponent, NoopAnimationsModule, TablerIconsModule.pick(TablerIcons)],
      providers: [
        { provide: BreakpointObserver, useValue: { observe: () => of({ matches: false, breakpoints: {} }) } },
        provideRouter([]),
        { provide: AuthService, useValue: { usuario$: usuario$.asObservable() } },
        { provide: BillingService, useValue: billingService },
        { provide: BillingStateService, useValue: billingState },
        { provide: ToastrService, useValue: toastr },
      ],
    });

    router = TestBed.inject(Router);
    spyOn(router, 'navigate');
    fixture = TestBed.createComponent(MinhaAssinaturaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  function emitUsuario(proprietario = true): void {
    usuario$.next({ id: 7, proprietario });
    fixture.detectChanges();
  }

  afterEach(() => {
    fixture?.destroy();
    TestBed.resetTestingModule();
  });

  it('bloqueia usuário não proprietário sem carregar dados de billing', () => {
    setup();

    emitUsuario(false);

    expect(fixture.nativeElement.textContent).toContain('Acesso restrito');
    expect(fixture.nativeElement.textContent).toContain('Somente o proprietário pode visualizar os dados da assinatura.');
    expect(billingService.historicoComercial).not.toHaveBeenCalled();
    expect(billingService.obterStatus).not.toHaveBeenCalled();
  });

  it('carrega resumo e status uma única vez para emissões equivalentes do proprietário', () => {
    setup();

    emitUsuario(true);
    emitUsuario(true);

    expect(billingService.historicoComercial).toHaveBeenCalledTimes(1);
    expect(billingService.obterStatus).toHaveBeenCalledTimes(1);
    expect(billingState.setFromResponse).toHaveBeenCalledOnceWith(access);
    expect(fixture.nativeElement.textContent).toContain('Minha assinatura');
    expect(fixture.nativeElement.textContent).toContain('Experimentação');
    expect(fixture.nativeElement.textContent).toContain('Pagamentos legados');
  });

  it('mostra erro com retry sem navegar automaticamente', () => {
    setup();
    billingService.historicoComercial.and.returnValues(throwError(() => new Error('falha')), of(historico));

    emitUsuario(true);
    expect(fixture.nativeElement.textContent).toContain('Não foi possível carregar a assinatura.');
    expect(router.navigate).not.toHaveBeenCalled();

    component.carregarResumo();
    fixture.detectChanges();

    expect(billingService.historicoComercial).toHaveBeenCalledTimes(2);
    expect(billingService.obterStatus).toHaveBeenCalledTimes(2);
    expect(component.error).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Acesso comercial');
  });

  it('mantém pagamentos históricos em consulta e pagina a partir do contrato comercial', () => {
    setup({ ...historico, pagamentosLegados: { ...historico.pagamentosLegados, temProxima: true } });
    emitUsuario();

    expect(fixture.nativeElement.textContent).toContain('Aprovado');
    expect(fixture.nativeElement.textContent).not.toContain('Abrir cobrança');
    expect(component.podeAvancarHistorico).toBeTrue();

    component.carregarResumo(1);
    expect(billingService.historicoComercial).toHaveBeenCalledWith(1);
  });

  it('preserva o fluxo de consulta da compra pendente', () => {
    setup({ ...historico, compraPendente: 'cm-oferta:fixture' });
    emitUsuario();

    component.irParaPlanos();
    expect(router.navigate).toHaveBeenCalledOnceWith(['/billing/return']);
    sessionStorage.removeItem('billing_checkout_pending');
  });
});
