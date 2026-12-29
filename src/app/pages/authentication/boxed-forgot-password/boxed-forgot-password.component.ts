import { DOCUMENT } from '@angular/common';
import { canalSuporteInstitucional } from '../shared/suporte-institucional';
import { Component, DestroyRef, ElementRef, Injector, ViewChild, afterNextRender, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TablerIconsModule } from 'angular-tabler-icons';
import { finalize } from 'rxjs';
import { BrandingComponent } from '../../../layouts/full/vertical/sidebar/branding.component';
import { MaterialModule } from '../../../material.module';
import { AuthService } from '../../../services/auth.service';
import { focusInvalidAuthInput } from '../shared/auth-form-focus';
import { mensagemFalhaRecuperacao } from '../shared/recovery-error';

@Component({
  selector: 'app-boxed-forgot-password',
  standalone: true,
  imports: [RouterModule, MaterialModule, ReactiveFormsModule, BrandingComponent, TablerIconsModule],
  templateUrl: './boxed-forgot-password.component.html',
  styleUrl: '../shared/_auth-recovery.scss',
})
export class AppBoxedForgotPasswordComponent {
  private readonly auth = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  @ViewChild('authForm') private authForm?: ElementRef<HTMLFormElement>;
  @ViewChild('heading') private heading?: ElementRef<HTMLHeadingElement>;

  readonly form = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
  });
  enviando = false;
  solicitacaoRegistrada = false;
  erro = '';
  readonly suporte = canalSuporteInstitucional(inject(DOCUMENT));

  submit(): void {
    if (this.enviando || this.solicitacaoRegistrada) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      focusInvalidAuthInput(this.authForm?.nativeElement);
      return;
    }

    this.erro = '';
    this.enviando = true;
    this.auth.recuperarSenha(this.form.controls.email.value).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.enviando = false),
    ).subscribe({
      next: () => {
        this.solicitacaoRegistrada = true;
        afterNextRender(() => this.heading?.nativeElement.focus(), { injector: this.injector });
      },
      error: erro => {
        const semResposta = [0, 502, 504, undefined].includes(erro?.status);
        this.erro = mensagemFalhaRecuperacao(erro?.status, semResposta
          ? 'Não foi possível confirmar a solicitação. Verifique sua conexão e tente novamente.'
          : 'Não foi possível registrar a solicitação. Tente novamente.');
      },
    });
  }

  tentarNovamente(): void {
    this.solicitacaoRegistrada = false;
    this.erro = '';
    afterNextRender(() => {
      this.authForm?.nativeElement.querySelector<HTMLInputElement>('#recovery-email')?.focus();
    }, { injector: this.injector });
  }
}
