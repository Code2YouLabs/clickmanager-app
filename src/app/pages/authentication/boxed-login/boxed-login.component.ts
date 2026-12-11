import { ErpGoogleButtonComponent, ProvaGoogleErp } from '../shared/erp-google-button.component';
import { AfterViewInit, Component, ElementRef, ViewChild } from '@angular/core';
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
import { AuthService } from '../../../services/auth.service';
import { ToastrService } from 'ngx-toastr';
import { environment } from 'src/environments/environment';
import { focusInvalidAuthInput } from '../shared/auth-form-focus';

declare global {
  interface Window {
    google?: {
      accounts?: {
        oauth2?: {
          initTokenClient: (config: GoogleTokenClientConfig) => GoogleTokenClient;
        };
      };
    };
  }
}

type GoogleTokenClient = {
  requestAccessToken: () => void;
};

type GoogleTokenClientConfig = {
  client_id: string;
  scope: string;
  callback: (response: GoogleTokenResponse) => void;
  prompt?: '' | 'consent' | 'select_account';
};

type GoogleTokenResponse = {
  access_token?: string;
  error?: string;
  error_description?: string;
};

@Component({
  selector: 'app-boxed-login',
  standalone: true,
  imports: [
    RouterModule,
    MaterialModule,
    FormsModule,
    ReactiveFormsModule,
    BrandingComponent,
    ErpGoogleButtonComponent,
  ],
  templateUrl: './boxed-login.component.html',
  styleUrls: ['./boxed-login.component.scss'],
})
export class AppBoxedLoginComponent implements AfterViewInit {
  options = this.settings.getOptions();
  showPassword = false;
  submitting = false;
  googleLoading = false;
  authError: string | null = null;
  @ViewChild('authForm', { read: ElementRef }) authForm?: ElementRef<HTMLFormElement>;
  protected get identidadeIsolada() { return this.authService.modoIsolado; }
  protected readonly prepararGoogle = () => this.authService.desafioGoogle(false);
  @ViewChild(ErpGoogleButtonComponent) private googleErp?: ErpGoogleButtonComponent;
  private googleTokenClient?: GoogleTokenClient;

  get busy(): boolean { return this.submitting || this.googleLoading; }

  constructor(
    private settings: CoreService,
    private router: Router,
    private authService: AuthService,
    private toastr: ToastrService) {}

  form = new FormGroup({
    uname: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required]),
    lembrar: new FormControl(false)
  });

  get f() {
    return this.form.controls;
  }

  ngAfterViewInit(): void {
    if (this.authService.modoIsolado || !environment.googleClientId) {
      return;
    }

    this.carregarGoogleScript()
      .then(() => this.inicializarGoogleClient())
      .catch(() => undefined);
  }

  submit() {
    if (this.busy) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      focusInvalidAuthInput(this.authForm?.nativeElement);
      return;
    }

    const { uname, password, lembrar } = this.form.value;

    this.submitting = true;
    this.authError = null;
    this.authService.login(uname!, password!, lembrar!).subscribe({
      next: (usuario) => {
        this.submitting = false;
        this.router.navigateByUrl(this.authService.getDefaultRouteForUsuario(usuario));
      },
      error: (error) => {
        this.submitting = false;
        if (error?.status === 402) {
          return;
        }

        this.authError = this.identidadeIsolada
          ? this.mensagemIdentidade(error?.status, 'E-mail ou senha inválidos')
          : 'E-mail ou senha inválidos';
        this.toastr.error(this.authError);
      }
    });
  }

  handleGoogleClick(): void {
    if (this.submitting || this.googleLoading) {
      return;
    }

    if (!environment.googleClientId) {
      this.toastr.warning('Configure o Google Client ID para habilitar esse login.');
      return;
    }

    this.googleLoading = true;
    this.authError = null;

    this.carregarGoogleScript()
      .then(() => {
        this.inicializarGoogleClient();

        if (!this.googleTokenClient) {
          throw new Error('Google Identity Services não carregou.');
        }

        this.googleTokenClient.requestAccessToken();
        this.googleLoading = false;
      })
      .catch(() => {
        this.googleLoading = false;
        this.authError = 'Não foi possível abrir o login do Google.';
        this.toastr.error(this.authError);
      });
  }

  abrirCriacaoConta(event?: MouseEvent): void {
    if (event && (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) return;
    this.authService.clearSession();
    // RouterLink handles pointer/keyboard navigation; keep the programmatic command available.
    if (!event) this.router.navigateByUrl('/authentication/registro-gestor');
  }

  private inicializarGoogleClient(): void {
    if (!environment.googleClientId || !window.google?.accounts?.oauth2 || this.googleTokenClient) {
      return;
    }

    this.googleTokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: environment.googleClientId,
      scope: 'openid email profile',
      prompt: 'select_account',
      callback: (response) => this.handleGoogleTokenResponse(response),
    });
  }

  private carregarGoogleScript(): Promise<void> {
    if (window.google?.accounts?.oauth2) {
      return Promise.resolve();
    }

    const existingScript = document.getElementById('google-identity-services');
    if (existingScript) {
      return new Promise((resolve, reject) => {
        const timeout = window.setTimeout(() => reject(), 5000);
        const resolveWhenReady = () => {
          window.clearTimeout(timeout);
          resolve();
        };

        if (window.google?.accounts?.oauth2) {
          resolveWhenReady();
          return;
        }

        existingScript.addEventListener('load', resolveWhenReady, { once: true });
        existingScript.addEventListener('error', () => {
          window.clearTimeout(timeout);
          reject();
        }, { once: true });
      });
    }

    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.id = 'google-identity-services';
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = () => resolve();
      script.onerror = () => reject();
      document.head.appendChild(script);
    });
  }

  private handleGoogleTokenResponse(response: GoogleTokenResponse): void {
    const accessToken = response?.access_token;

    if (response?.error || !accessToken || this.submitting) {
      this.googleLoading = false;
      if (response?.error) {
        this.authError = 'Não foi possível entrar com Google.';
        this.toastr.error(this.authError);
      }
      return;
    }

    this.entrarGoogle({ accessToken });
  }

  protected entrarGoogle(prova: ProvaGoogleErp | { accessToken: string }): void {
    if (this.submitting) return;
    this.submitting = true;
    this.googleLoading = true;
    this.authError = null;
    this.authService.loginGoogle(prova, this.form.value.lembrar === true).subscribe({
      next: usuario => {
        this.submitting = false;
        this.googleLoading = false;
        this.router.navigateByUrl(this.authService.getDefaultRouteForUsuario(usuario));
      },
      error: err => {
        this.submitting = false;
        this.googleLoading = false;
        const msg = this.identidadeIsolada ? this.mensagemIdentidade(err?.status, 'Não foi possível entrar com Google.')
          : err?.error?.message || err?.message || 'Não foi possível entrar com Google.';
        this.authError = msg;
        this.toastr.error(msg);
        this.googleErp?.renovar();
      }
    });
  }
  private mensagemIdentidade(status: number | undefined, padrao: string): string {
    if (status === 412) return 'Use um navegador com suporte à coordenação de sessões em HTTPS.';
    if (status === 429) return 'Muitas tentativas. Aguarde para tentar novamente.';
    if (status === 403) return 'A origem ou a proteção da solicitação foi recusada.';
    if (status === 0 || status === 503 || status === undefined) return 'Serviço de autenticação indisponível. Tente novamente.';
    return padrao;
  }
}
