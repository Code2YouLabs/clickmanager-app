import { Component, DestroyRef, ElementRef, Injector, OnInit, ViewChild, afterNextRender, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DOCUMENT } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { finalize, Subject, takeUntil } from 'rxjs';
import { MaterialModule } from '../../material.module';
import { BrandingComponent } from '../../layouts/full/vertical/sidebar/branding.component';
import { AuthService } from '../../services/auth.service';
import { mensagemFalhaRecuperacao } from './shared/recovery-error';
import { canalSuporteInstitucional } from './shared/suporte-institucional';

@Component({
  standalone: true,
  imports: [RouterModule, MaterialModule, BrandingComponent],
  styleUrl: './shared/_auth-recovery.scss',
  template: `
    <main class="auth-page bg-gredient" aria-labelledby="titulo-regularizacao-email">
      <mat-card class="cardWithShadow auth-entry-card recovery-card">
        <mat-card-content class="auth-body recovery-body">
          <header><div class="auth-branding"><app-branding /></div>
            <div class="auth-intro">
              <h1 #titulo tabindex="-1" id="titulo-regularizacao-email">{{ concluido ? 'E-mail de acesso atualizado!' : indisponivel ? 'Este link não está mais disponível' : 'Confirme seu novo e-mail' }}</h1>
              <p>{{ concluido ? 'Suas sessões anteriores foram encerradas. Entre novamente com seu novo endereço.'
                : indisponivel ? 'Solicite orientação sobre uma nova regularização.'
                : 'Ao confirmar, seu endereço de autenticação será atualizado e suas sessões anteriores serão encerradas.' }}</p>
            </div>
          </header>
          @if (erro) { <p role="alert" class="auth-feedback">{{ erro }}</p> }
          <div class="recovery-actions">
            @if (!concluido && !indisponivel) {
              <button type="button" mat-flat-button color="primary" class="auth-submit-btn"
                [disabled]="enviando" (click)="confirmar()">{{ enviando ? 'Confirmando…' : 'Confirmar meu novo e-mail' }}</button>
            }
            <a class="auth-link" routerLink="/authentication/login">Voltar ao login</a>
            @if (suporte) { <a class="auth-link" [href]="suporte" rel="noreferrer noopener">Canal oficial de suporte</a> }
          </div>
        </mat-card-content>
      </mat-card>
    </main>
  `,
})
export class RegularizarEmailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly auth = inject(AuthService);
  private readonly destroy = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly provaMudou = new Subject<void>();
  @ViewChild('titulo') private titulo?: ElementRef<HTMLHeadingElement>;
  readonly suporte = canalSuporteInstitucional(inject(DOCUMENT));
  private prova = '';
  enviando = false;
  concluido = false;
  indisponivel = false;
  erro = '';

  ngOnInit(): void {
    this.route.fragment.pipe(takeUntilDestroyed(this.destroy)).subscribe(fragmento => {
      if (fragmento) history.replaceState(history.state, '', window.location.pathname);
      this.provaMudou.next();
      this.prova = new URLSearchParams(fragmento ?? '').get('prova') ?? '';
      this.concluido = false;
      this.indisponivel = !this.prova;
      this.erro = '';
      this.focarTitulo();
    });
  }

  confirmar(): void {
    if (this.enviando || !this.prova || this.indisponivel || this.concluido) return;
    this.enviando = true;
    this.erro = '';
    const prova = this.prova;
    this.auth.concluirAlteracaoEmailAssistida(prova).pipe(takeUntil(this.provaMudou), takeUntilDestroyed(this.destroy),
      finalize(() => this.enviando = false)).subscribe({
      next: () => {
        if (this.prova !== prova) return;
        this.prova = '';
        this.concluido = true;
        this.focarTitulo();
      },
      error: e => {
        if (this.prova !== prova) return;
        if (e?.status === 401 || e?.status === 409) {
          this.prova = '';
          this.indisponivel = true;
          this.focarTitulo();
        } else {
          this.erro = mensagemFalhaRecuperacao(e?.status, 'Não foi possível confirmar a atualização. Tente novamente.');
        }
      },
    });
  }
  private focarTitulo(): void {
    afterNextRender(() => this.titulo?.nativeElement.focus(), { injector: this.injector });
  }
}
