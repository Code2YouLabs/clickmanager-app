import { validarSenhaNova } from 'src/app/shared/politica-senha';
import { ErpGoogleButtonComponent, ProvaGoogleErp } from '../shared/erp-google-button.component';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { CoreService } from 'src/app/services/core.service';
import {
  FormGroup,
  FormControl,
  Validators,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MaterialModule } from '../../../material.module';
import { BrandingComponent } from '../../../layouts/full/vertical/sidebar/branding.component';
import { ToastrService } from 'ngx-toastr';
import { LandingEtapaFunil, LandingpagePublicService } from 'src/app/pages/theme-pages/landingpage/landingpage-public.service';
import { AuthService } from 'src/app/services/auth.service';
import { TipoEmpresa } from 'src/app/models/empresa/tipo-empresa.enum';
import { resolveOnboardingV2RouteFromProgress } from 'src/app/pages/onboarding-v2/models/onboarding-v2.models';
import { OnboardingV2Service } from 'src/app/pages/onboarding-v2/services/onboarding-v2.service';
import { OnboardingV2StateService } from 'src/app/pages/onboarding-v2/services/onboarding-v2-state.service';
import { catchError, map, of, switchMap, throwError, timeout } from 'rxjs';
import { ErrorStateMatcher } from '@angular/material/core';
import { focusInvalidAuthInput } from '../shared/auth-form-focus';

const MENSAGEM_OFERTA_ALTERADA = 'A oferta mudou. Confira as condições atuais antes de continuar.';
const MENSAGEM_CONFLITO_CADASTRO = 'Não foi possível criar uma conta com esses dados. Se você já tem uma conta, entre pelo método cadastrado ou procure o suporte para recuperar o acesso.';

@Component({
  selector: 'app-boxed-register',
  standalone: true,
  imports: [
    RouterModule,
    MaterialModule,
    FormsModule,
    ReactiveFormsModule,
    BrandingComponent,
    ErpGoogleButtonComponent,
  ],
  templateUrl: './boxed-register.component.html',
  styleUrl: './boxed-register.component.scss',
})
export class AppBoxedRegisterComponent implements OnInit {
  private readonly landingSessionStorageKey = 'clickmanager:landing:session-id';
  private readonly landingStageStoragePrefix = 'clickmanager:landing:stage';
  private readonly pageTitle = 'Cadastro de Empresa';
  private sessionId = '';
  private readonly tipoEmpresa = TipoEmpresa.GRAFICA;
  protected readonly prepararGoogle = () => this.authService.desafioGoogle(true);
  @ViewChild(ErpGoogleButtonComponent) private googleErp?: ErpGoogleButtonComponent;
  submitting = false;
  googleLoading = false;
  showPassword = false;
  showConfirmPassword = false;
  authError: string | null = null;
  carregandoOferta = false;
  diasGratuitos: number | null = null;
  ofertaIndisponivel = false;
  private revisaoOferta?: number;
  @ViewChild('authForm', { read: ElementRef }) authForm?: ElementRef<HTMLFormElement>;
  readonly confirmPasswordErrorMatcher: ErrorStateMatcher = {
    isErrorState: control => !!control && (control.touched || control.dirty) && (control.invalid || this.senhaDivergente),
  };

  get busy(): boolean { return this.submitting || this.googleLoading || this.carregandoOferta || this.ofertaIndisponivel; }

  @ViewChild('registerCard', { read: ElementRef }) registerCard?: ElementRef<HTMLElement>;

  options = this.settings.getOptions();

  constructor(
    private settings: CoreService,
    private router: Router,
    private toastr: ToastrService,
    private onboardingV2Service: OnboardingV2Service,
    private onboardingV2State: OnboardingV2StateService,
    private landingpagePublicService: LandingpagePublicService,
    private authService: AuthService
  ) { }

  protected get minimoSenha(): number { return 15; }

  form = new FormGroup({
    usuario: new FormGroup({
      nome: new FormControl<string | null>('', [Validators.required, Validators.minLength(6)]),
      email: new FormControl<string | null>('', [Validators.required, Validators.email]),
      senha: new FormControl<string | null>('', [Validators.required, validarSenhaNova]),
      confirmarSenha: new FormControl<string | null>('', [Validators.required]),
    }),
  });

  ngOnInit(): void {
    this.sessionId = this.ensureSessionId();
    this.registrarEtapaFunil('FORMULARIO_VISUALIZADO');
    this.carregarOferta(new URLSearchParams(window.location.search).has('revisao_trial'));
  }

  get usuario(): FormGroup {
    return this.form.get('usuario') as FormGroup;
  }

  get usuarioNomeControl(): FormControl {
    return this.usuario.get('nome') as FormControl;
  }

  get usuarioEmailControl(): FormControl {
    return this.usuario.get('email') as FormControl;
  }

  get usuarioSenhaControl(): FormControl {
    return this.usuario.get('senha') as FormControl;
  }

  get usuarioConfirmarSenhaControl(): FormControl {
    return this.usuario.get('confirmarSenha') as FormControl;
  }

  get senhaDivergente(): boolean {
    const senha = this.usuarioSenhaControl.value;
    const confirmarSenha = this.usuarioConfirmarSenhaControl.value;
    return !!senha && !!confirmarSenha && senha !== confirmarSenha;
  }

  get formPronto(): boolean {
    return this.form.valid && !this.senhaDivergente;
  }

  get ctaLabel(): string {
    return this.submitting ? 'Criando sua conta...' : 'Criar conta';
  }

  handleEnter(event: Event): void {
    const target = event.target as HTMLElement | null;
    if (!target || (target.tagName !== 'INPUT' && !(target instanceof HTMLButtonElement && target.type === 'submit'))) {
      return;
    }

    event.preventDefault();
    if (this.busy) return;

    const focusables = Array.from(
      this.registerCard?.nativeElement.querySelectorAll<HTMLInputElement | HTMLButtonElement>(
        'form input'
      ) ?? []
    ).filter(element => !element.disabled && element.offsetParent !== null);

    const currentIndex = focusables.indexOf(target as HTMLInputElement);
    const nextElement = focusables[currentIndex + 1];

    if (nextElement) {
      nextElement.focus();
      return;
    }

    this.submit();
  }

  submit() {
    if (this.busy) {
      return;
    }

    if (this.form.invalid || this.senhaDivergente) {
      this.form.markAllAsTouched();
      focusInvalidAuthInput(this.authForm?.nativeElement, this.senhaDivergente ? '#register-confirm-password' : undefined);
      return;
    }

    const raw = this.form.value;

    const usuario = raw.usuario!;
    const nomeUsuario = String(usuario.nome || '').trim();
    const emailUsuario = String(usuario.email || '').trim();

    const payload = {
      ...(this.revisaoOferta !== undefined ? { revisaoOferta: this.revisaoOferta } : {}),
      empresa: {
        nome: this.nomeEmpresaProvisorio(nomeUsuario, emailUsuario),
        tipoEmpresa: this.tipoEmpresa,
        email: emailUsuario,
      },
      usuario: {
        nome: nomeUsuario,
        username: emailUsuario,
        senha: usuario.senha!,
      },
    };

    this.submitting = true;
    this.authError = null;

    const cadastro = this.authService.cadastrarErp(payload);
    cadastro.pipe(switchMap(() => this.destinoAposCadastro())
    ).subscribe({
      next: destino => {
        this.registrarEtapaFunil('FORMULARIO_CONCLUIDO');
        this.resetFunilSession();
        this.toastr.success(destino === '/billing/pagamento'
          ? 'Conta criada. Consulte as ofertas para liberar o acesso.'
          : 'Conta criada. Complete a configuração inicial.');
        this.submitting = false;
        this.router.navigateByUrl(destino);
      },
      error: err => {
        this.submitting = false;
        if (this.tratarConflitoCadastro(err)) return;
        const msg = err?.error?.message || err?.message || 'Erro desconhecido';
        this.authError = 'Erro ao concluir cadastro: ' + msg;
        this.toastr.error(this.authError);
      }
    });
  }

  recarregarOferta(): void {
    this.authError = 'Confira as condições atuais antes de continuar o cadastro.';
    this.carregarOferta(true);
  }

  private tratarConflitoCadastro(erro: { status?: number; error?: { message?: string } } | null): boolean {
    if (erro?.status !== 409) return false;
    if (erro.error?.message === MENSAGEM_OFERTA_ALTERADA) {
      this.recarregarOferta();
    } else {
      this.authError = MENSAGEM_CONFLITO_CADASTRO;
      this.toastr.error(this.authError);
    }
    return true;
  }

  private carregarOferta(exigirVinculo: boolean): void {
    this.carregandoOferta = true;
    this.ofertaIndisponivel = false;
    this.diasGratuitos = null;
    this.revisaoOferta = undefined;
    this.onboardingV2Service.ofertaExperimentacao().pipe(timeout(8000)).subscribe({
      next: oferta => {
        this.carregandoOferta = false;
        if (!oferta.cadastroIntegrado || !Number.isSafeInteger(oferta.revisao)) {
          this.ofertaIndisponivel = exigirVinculo;
          return;
        }
        this.revisaoOferta = oferta.revisao;
        this.diasGratuitos = oferta.habilitada ? oferta.diasGratuitos : null;
      },
      error: () => {
        this.carregandoOferta = false;
        this.ofertaIndisponivel = exigirVinculo;
      },
    });
  }

  protected cadastrarGoogle(prova: ProvaGoogleErp): void {
    if (this.submitting) return;
    this.submitting = true;
    this.googleLoading = true;
    this.authError = null;
    const revisao = this.revisaoOferta === undefined ? {} : { revisaoOferta: this.revisaoOferta };
    const cadastro = this.authService.cadastrarErp({
      ...revisao,
      empresa: { nome: 'Minha empresa', tipoEmpresa: this.tipoEmpresa },
      usuario: { nome: this.form.value.usuario?.nome?.trim() || 'Responsável' },
    }, prova);
    cadastro.pipe(switchMap(() => this.destinoAposCadastro())
    ).subscribe({
      next: destino => {
        this.registrarEtapaFunil('FORMULARIO_CONCLUIDO');
        this.resetFunilSession();
        this.toastr.success(destino === '/billing/pagamento'
          ? 'Conta criada. Consulte as ofertas para liberar o acesso.'
          : 'Conta criada. Complete a configuração inicial.');
        this.submitting = false;
        this.googleLoading = false;
        this.router.navigateByUrl(destino);
      },
      error: err => {
        this.submitting = false;
        this.googleLoading = false;
        this.googleErp?.renovar();
        if (this.tratarConflitoCadastro(err)) return;
        const msg = err?.error?.message || err?.message || 'Erro desconhecido';
        this.authError = err?.status === 401
          ? 'Não foi possível confirmar o cadastro com Google. Selecione a conta novamente para tentar.'
          : 'Erro ao entrar com Google: ' + msg;
        this.toastr.error(this.authError);
      }
    });
  }

  private destinoAposCadastro() {
    return this.onboardingV2State.refreshProgress().pipe(
      map(resolveOnboardingV2RouteFromProgress),
      catchError(erro => erro?.status === 402 ? of('/billing/pagamento') : throwError(() => erro)),
    );
  }

  private nomeEmpresaProvisorio(nomeUsuario: string, emailUsuario: string): string {
    if (nomeUsuario) {
      return `Empresa de ${nomeUsuario}`;
    }

    const emailPrefix = emailUsuario.split('@')[0]?.trim();
    return emailPrefix ? `Empresa de ${emailPrefix}` : 'Minha empresa';
  }

  private registrarEtapaFunil(etapaFunil: LandingEtapaFunil, onComplete?: () => void): void {
    if (etapaFunil === 'FORMULARIO_CONCLUIDO') {
      this.enviarEtapaFunil(etapaFunil, onComplete);
      return;
    }

    const stageStorageKey = `${this.landingStageStoragePrefix}:${etapaFunil}:${this.getCurrentPath()}`;
    if (sessionStorage.getItem(stageStorageKey)) {
      onComplete?.();
      return;
    }

    this.enviarEtapaFunil(etapaFunil, () => {
      sessionStorage.setItem(stageStorageKey, '1');
      onComplete?.();
    });
  }

  private enviarEtapaFunil(etapaFunil: LandingEtapaFunil, onComplete?: () => void): void {
    this.landingpagePublicService.registrarEtapa({
      pagina: this.pageTitle,
      path: this.getCurrentPath(),
      sessionId: this.sessionId,
      etapaFunil,
    }).subscribe({
      next: () => onComplete?.(),
      error: () => onComplete?.(),
    });
  }

  private ensureSessionId(): string {
    const existing = sessionStorage.getItem(this.landingSessionStorageKey);
    if (existing) {
      return existing;
    }

    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `landing-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

    sessionStorage.setItem(this.landingSessionStorageKey, generated);
    return generated;
  }

  private resetFunilSession(): void {
    this.sessionId = this.generateSessionId();
    sessionStorage.setItem(this.landingSessionStorageKey, this.sessionId);

    Object.keys(sessionStorage)
      .filter(key => key.startsWith(this.landingStageStoragePrefix))
      .forEach(key => sessionStorage.removeItem(key));
  }

  private generateSessionId(): string {
    return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `landing-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }

  private getCurrentPath(): string {
    return window.location.pathname || '/';
  }
}
