import { ErpGoogleButtonComponent, ProvaGoogleErp } from '../shared/erp-google-button.component';
import { Component, ElementRef, ViewChild } from '@angular/core';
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
import { focusInvalidAuthInput } from '../shared/auth-form-focus';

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
export class AppBoxedLoginComponent {
  options = this.settings.getOptions();
  showPassword = false;
  submitting = false;
  googleLoading = false;
  authError: string | null = null;
  @ViewChild('authForm', { read: ElementRef }) authForm?: ElementRef<HTMLFormElement>;
  protected readonly prepararGoogle = () => this.authService.desafioGoogle(false);
  @ViewChild(ErpGoogleButtonComponent) private googleErp?: ErpGoogleButtonComponent;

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

        this.authError = this.mensagemIdentidade(error?.status, 'E-mail ou senha inválidos');
        this.toastr.error(this.authError);
      }
    });
  }

  abrirCriacaoConta(event?: MouseEvent): void {
    if (event && (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) return;
    this.authService.clearSession();
    // RouterLink handles pointer/keyboard navigation; keep the programmatic command available.
    if (!event) this.router.navigateByUrl('/authentication/registro-gestor');
  }

  protected entrarGoogle(prova: ProvaGoogleErp): void {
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
        const msg = this.mensagemIdentidade(err?.status, 'Não foi possível entrar com Google.');
        this.authError = msg;
        this.toastr.error(msg);
        this.googleErp?.renovar();
      }
    });
  }
  private mensagemIdentidade(status: number | undefined, padrao: string): string {
    if (status === 412) return 'Use um navegador com suporte à coordenação de sessões em HTTPS.';
    if (status === 429) return 'Muitas tentativas. Aguarde para tentar novamente.';
    if (status === 428) return 'Troca de senha obrigatória. Solicite a recuperação pelo e-mail verificado.';
    if (status === 403) return 'A origem ou a proteção da solicitação foi recusada.';
    if (status === 0 || status === 503 || status === undefined) return 'Serviço de autenticação indisponível. Tente novamente.';
    return padrao;
  }
}
