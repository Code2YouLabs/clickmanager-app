import { senhaNovaValida } from 'src/app/shared/politica-senha';
import { DatePipe } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Observable, finalize, of, switchMap } from 'rxjs';
import { SectionCardComponent } from 'src/app/components/section-card/section-card.component';
import { AuthApiService, CONTA_ERP, DiagnosticoIdentidade } from 'src/app/services/auth-api.service';
import { AuthService } from 'src/app/services/auth.service';
import { ErpGoogleButtonComponent, ProvaGoogleErp } from '../../authentication/shared/erp-google-button.component';

type Acao = 'senha' | 'vincular' | 'remover-google' | 'remover-senha' | 'verificar-email' | 'trocar-email' | 'revogar';

@Component({
  selector: 'app-seguranca-conta',
  imports: [DatePipe, FormsModule, MatButtonModule, MatCheckboxModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, ErpGoogleButtonComponent, SectionCardComponent],
  templateUrl: './seguranca-conta.component.html',
  styles: `
    dl { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(160px, 100%), 1fr)); gap: 12px; }
    dt { font-weight: 600; }
    dd { margin: 4px 0 0; }
    form { display: grid; gap: 8px; max-width: 480px; }
  `,
})
export class SegurancaContaComponent {
  private readonly api = inject(AuthApiService);
  private readonly auth = inject(AuthService);
  private readonly destroy = inject(DestroyRef);
  protected readonly dados = signal<DiagnosticoIdentidade | null>(null);
  protected readonly carregando = signal(false);
  protected readonly enviando = signal(false);
  protected readonly falha = signal('');
  protected readonly retorno = signal('');
  protected readonly acao = signal<Acao | ''>('');
  protected readonly google = signal<'reauth' | 'vinculo' | ''>('');
  protected readonly confirmado = signal(false);
  protected senha = '';
  protected senhaNova = '';
  protected confirmacaoSenha = '';
  protected email = '';
  private provaVinculo?: string;
  protected readonly iniciarGoogle = () => this.google() === 'vinculo' && this.provaVinculo
    ? of({ valor: this.provaVinculo })
    : this.auth.coordenarSeguranca(() => this.api.comandoErp<{ valor: string }>(CONTA_ERP + '/desafios/google', {}));

  constructor() { this.carregar(); }

  protected carregar() {
    this.carregando.set(true);
    this.falha.set('');
    this.api.diagnosticoErp().pipe(
      takeUntilDestroyed(this.destroy), finalize(() => this.carregando.set(false)),
    ).subscribe({
      next: dados => this.dados.set(dados),
      error: erro => this.falha.set(this.mensagem(erro.status)),
    });
  }

  protected selecionar(acao: Acao | '') {
    this.acao.set(acao);
    this.google.set('');
    this.confirmado.set(false);
    this.provaVinculo = undefined;
    this.senha = '';
    this.senhaNova = '';
    this.confirmacaoSenha = '';
    this.email = '';
    this.falha.set('');
    this.retorno.set('');
  }

  protected confirmar(dados: DiagnosticoIdentidade) {
    const acao = this.acao();
    if (!acao || !this.confirmado() || this.enviando() || this.google()) return;
    if (acao === 'senha' && (!senhaNovaValida(this.senhaNova) || this.senhaNova !== this.confirmacaoSenha)) {
      this.falha.set('Informe uma senha de 15 a 128 caracteres e repita a mesma senha.');
      return;
    }
    if (acao === 'revogar') {
      this.executar(this.auth.coordenarSeguranca(() => this.api.comandoErp(CONTA_ERP + '/revogacao-coletiva', {}), true));
      return;
    }
    if (acao === 'remover-senha' || !dados.metodos.includes('SENHA')) {
      if (dados.metodos.includes('GOOGLE')) this.google.set('reauth');
      return;
    }
    if (!this.senha) return;
    const senha = this.senha;
    this.senha = '';
    if (acao === 'remover-google') {
      this.executar(this.auth.coordenarSeguranca(
        () => this.api.comandoErp(CONTA_ERP + '/metodos/GOOGLE', { senha }, 'DELETE'), true,
      ));
      return;
    }
    this.comReautenticacao(acao, { senha });
  }

  protected recebeGoogle(prova: ProvaGoogleErp) {
    const acao = this.acao();
    if (!acao || !this.confirmado() || this.enviando()) return;
    if (this.google() === 'vinculo' && acao === 'vincular') {
      this.executar(this.auth.coordenarSeguranca(() => this.api.comandoErp(
        CONTA_ERP + '/metodos/google', { prova: prova.nonce, idToken: prova.credential }, 'PUT',
      ), true));
    } else if (acao === 'remover-senha') {
      this.executar(this.auth.coordenarSeguranca(() => this.api.comandoErp(
        CONTA_ERP + '/metodos/SENHA', { prova: prova.nonce, idToken: prova.credential }, 'DELETE',
      ), true));
    } else {
      this.comReautenticacao(acao, { prova: prova.nonce, idToken: prova.credential });
    }
  }

  private comReautenticacao(acao: Acao, fator: object) {
    const senha = this.senhaNova;
    const email = this.email.trim();
    this.senhaNova = '';
    this.confirmacaoSenha = '';
    this.executar(this.auth.coordenarSeguranca(() =>
      this.api.comandoErp<{ valor: string }>(CONTA_ERP + '/desafios', fator).pipe(switchMap(({ valor }) => {
        switch (acao) {
          case 'vincular': return of(valor);
          case 'senha': return this.api.comandoErp(CONTA_ERP + '/senha', { prova: valor, senha }, 'PUT');
          case 'verificar-email': return this.api.comandoErp(CONTA_ERP + '/email/verificacao', { valor });
          case 'trocar-email': return this.api.comandoErp(CONTA_ERP + '/email/troca', { prova: valor, email });
          default: throw new Error('Operação indisponível.');
        }
      })), acao === 'senha'), valor => {
      if (acao === 'vincular' && typeof valor === 'string') {
        this.provaVinculo = valor;
        this.google.set('vinculo');
      } else if (acao === 'verificar-email' || acao === 'trocar-email') {
        this.selecionar('');
        this.retorno.set('Solicitação registrada. A confirmação depende do canal de e-mail.');
      }
    });
  }

  private executar(comando: Observable<unknown>, pronto?: (valor: unknown) => void) {
    this.enviando.set(true);
    this.falha.set('');
    this.retorno.set('');
    comando.pipe(takeUntilDestroyed(this.destroy), finalize(() => this.enviando.set(false))).subscribe({
      next: valor => pronto?.(valor),
      error: erro => {
        this.google.set('');
        this.provaVinculo = undefined;
        this.confirmado.set(false);
        const mensagem = erro.status === 400 ? erro.error?.message : undefined;
        this.falha.set(mensagem || this.mensagem(erro.status));
      },
    });
  }

  private mensagem(status: number): string {
    switch (status) {
      case 401: return 'A credencial ou a prova expirou. Confirme sua identidade novamente.';
      case 403: return 'A solicitação de segurança não foi autorizada.';
      case 409: return 'A operação entrou em conflito com o estado atual da conta.';
      case 429: return 'Muitas tentativas. Aguarde para continuar.';
      case 503: return 'O serviço está temporariamente indisponível. Tente novamente mais tarde.';
      default: return 'Não foi possível concluir a operação de segurança.';
    }
  }
}
