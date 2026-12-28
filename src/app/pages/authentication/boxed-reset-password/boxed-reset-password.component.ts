import { DOCUMENT } from '@angular/common';
import { canalSuporteInstitucional } from '../shared/suporte-institucional';
import { Component, DestroyRef, ElementRef, Injector, OnInit, ViewChild, afterNextRender, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ErrorStateMatcher } from '@angular/material/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { TablerIconsModule } from 'angular-tabler-icons';
import { ToastrService } from 'ngx-toastr';
import { Subject, finalize, takeUntil } from 'rxjs';
import { validarSenhaNova } from 'src/app/shared/politica-senha';
import { BrandingComponent } from '../../../layouts/full/vertical/sidebar/branding.component';
import { MaterialModule } from '../../../material.module';
import { AuthService } from '../../../services/auth.service';
import { focusInvalidAuthInput } from '../shared/auth-form-focus';
import { mensagemFalhaRecuperacao } from '../shared/recovery-error';

@Component({
  selector: 'app-boxed-reset-password',
  standalone: true,
  imports: [RouterModule, MaterialModule, ReactiveFormsModule, BrandingComponent, TablerIconsModule],
  templateUrl: './boxed-reset-password.component.html',
  styleUrl: '../shared/_auth-recovery.scss',
})
export class AppBoxedResetPasswordComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly auth = inject(AuthService);
  private readonly toastr = inject(ToastrService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly provaMudou = new Subject<void>();
  @ViewChild('authForm') private authForm?: ElementRef<HTMLFormElement>;
  @ViewChild('heading') private heading?: ElementRef<HTMLHeadingElement>;
  private prova = '';

  regularizacao = false;
  enviando = false;
  etapa: 'senha' | 'incompleto' | 'indisponivel' | 'concluido' = 'senha';
  erro = '';
  readonly suporte = canalSuporteInstitucional(inject(DOCUMENT));
  mostrarSenha = false;
  mostrarConfirmacao = false;

  readonly form = new FormGroup({
    novaSenha: new FormControl('', { nonNullable: true, validators: [Validators.required, validarSenhaNova] }),
    confirmacao: new FormControl('', { nonNullable: true, validators: Validators.required }),
  });

  readonly confirmacaoErrorMatcher: ErrorStateMatcher = {
    isErrorState: control => !!control && control.touched && (control.invalid || this.senhaDivergente),
  };

  ngOnInit(): void {
    this.regularizacao = this.route.snapshot.data['regularizacaoAssistida'] === true;
    if (this.regularizacao) this.form.controls.confirmacao.disable();
    this.route.fragment.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(fragmento => this.receberProva(fragmento));
  }

  private receberProva(fragmento: string | null): void {
    if (fragmento) history.replaceState(history.state, '', window.location.pathname);
    this.provaMudou.next();
    this.limparDados();
    this.prova = new URLSearchParams(fragmento ?? '').get('prova') ?? '';
    this.etapa = 'senha';
    if (this.prova) return;
    if (this.regularizacao) {
      this.toastr.error('O link de regularização está incompleto.');
      void this.router.navigate(['/authentication/login'], { replaceUrl: true });
      return;
    }
    this.etapa = 'incompleto';
  }

  get senhaDivergente(): boolean {
    const { novaSenha, confirmacao } = this.form.getRawValue();
    return !this.regularizacao && !!confirmacao && novaSenha !== confirmacao;
  }

  get titulo(): string {
    switch (this.etapa) {
      case 'incompleto': return 'O link está incompleto';
      case 'indisponivel': return 'Este link não está mais disponível';
      case 'concluido': return 'Senha redefinida com sucesso!';
      default: return this.regularizacao ? 'Regularizar acesso' : 'Crie uma nova senha';
    }
  }

  recusarColagemMultilinha(event: ClipboardEvent): void {
    if (!/[\r\n]/.test(event.clipboardData?.getData('text/plain') ?? '')) return;
    event.preventDefault();
    this.erro = 'Use uma senha sem quebras de linha.';
  }

  submit(): void {
    if (this.enviando || this.etapa !== 'senha' || !this.prova) return;
    if (this.form.invalid || this.senhaDivergente) {
      this.form.markAllAsTouched();
      focusInvalidAuthInput(this.authForm?.nativeElement, '#recovery-password-confirmation');
      return;
    }

    const { novaSenha } = this.form.getRawValue();
    this.enviando = true;
    this.erro = '';
    const conclusao = this.regularizacao ? this.auth.concluirRegularizacao(this.prova, novaSenha)
      : this.auth.resetarSenha(this.prova, novaSenha);
    conclusao.pipe(
      takeUntil(this.provaMudou),
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.enviando = false),
    ).subscribe({
      next: () => {
        this.limparDados();
        if (this.regularizacao) {
          this.toastr.success('Regularização concluída. Entre com sua nova senha.');
          void this.router.navigate(['/authentication/login'], { replaceUrl: true });
          return;
        }
        this.etapa = 'concluido';
        this.focarTitulo();
      },
      error: erro => {
        if (this.regularizacao) {
          const fallback = 'Não foi possível concluir a regularização. Verifique o link ou procure o suporte.';
          this.toastr.error(erro?.status === 400 ? erro.error?.message || fallback : fallback);
          return;
        }
        if (erro?.status === 401) {
          this.limparDados();
          this.etapa = 'indisponivel';
          this.focarTitulo();
          return;
        }
        if (erro?.status === 400) {
          this.erro = erro.error?.message === 'Senha comum ou previsível. Escolha outra senha.'
            ? 'Senha comum ou previsível. Escolha outra senha.'
            : 'A senha foi recusada. Confira os requisitos e escolha outra senha.';
          return;
        }
        const semResposta = [0, 502, 504, undefined].includes(erro?.status);
        this.erro = mensagemFalhaRecuperacao(erro?.status, semResposta
          ? 'Não foi possível confirmar a alteração. Verifique sua conexão. Se a senha já foi alterada, entre com a nova senha.'
          : 'Não foi possível redefinir a senha. Tente novamente.');
      },
    });
  }

  private limparDados(): void {
    this.prova = '';
    this.form.reset();
    this.mostrarSenha = false;
    this.mostrarConfirmacao = false;
    this.erro = '';
  }

  private focarTitulo(): void {
    afterNextRender(() => this.heading?.nativeElement.focus(), { injector: this.injector });
  }
}
