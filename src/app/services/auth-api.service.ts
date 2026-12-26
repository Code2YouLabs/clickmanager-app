import { HttpClient, HttpContext, HttpContextToken, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, switchMap, timeout } from 'rxjs';
import { ApiService } from './api.service';
import { SILENT_REQUEST } from '../interceptors/loading.interceptor';

export interface AcessoErp {
  accessToken: string;
  tokenType: string;
  expiraEm: string;
}

export type ImpedimentoRecuperacao = 'IDENTIDADE_INATIVA' | 'SEM_VINCULO_EMPRESARIAL' |
  'EMPRESA_INATIVA' | 'SEM_CREDENCIAL_LOCAL' | 'EMAIL_AUSENTE' | 'EMAIL_NAO_VERIFICADO' |
  'EMAIL_NAO_EXCLUSIVO' | 'CANAL_EMAIL_INDISPONIVEL' |
  'RECUPERACAO_EM_ANDAMENTO' | 'INTERVALO_RECUPERACAO';

export interface DiagnosticoIdentidade {
  versao: number;
  habilitado: boolean;
  proprietario: boolean;
  metodos: ('SENHA' | 'GOOGLE')[];
  ultimoLogin: string | null;
  sessoesVigentes: number;
  recuperacaoDisponivel: boolean;
  impedimentosRecuperacao?: ImpedimentoRecuperacao[];
  emailVerificado?: boolean;
  canalEmailDisponivel?: boolean;
}

export const COMANDO_IDENTIDADE_ERP = new HttpContextToken(() => false);
export const CONTA_ERP = '/api/usuarios/me/seguranca';
const AUTH_ERP = '/auth/v2';

@Injectable({ providedIn: 'root' })
export class AuthApiService {
  private readonly http = inject(HttpClient);
  private readonly silencioso = new HttpContext().set(SILENT_REQUEST, true);

  constructor(private api: ApiService) {}

  verificarSeTemUsuarios(): Observable<boolean> {
    return this.api.get<boolean>('auth/tem-usuarios');
  }

  loginErp(email: string, senha: string, persistente: boolean) {
    return this.comandoErp<AcessoErp>(AUTH_ERP + '/login', { email, senha, persistente });
  }

  cadastroErp(cadastro: object, persistente: boolean) {
    return this.comandoErp<AcessoErp>(AUTH_ERP + '/cadastro', { cadastro, persistente });
  }

  googleErp(idToken: string, nonce: string, persistente: boolean, cadastro?: object) {
    return this.comandoErp<AcessoErp>(AUTH_ERP + '/google', { idToken, nonce, persistente, cadastro });
  }

  desafioGoogle(finalidade: 'GOOGLE_LOGIN' | 'GOOGLE_CADASTRO') {
    return this.comandoErp<{ valor: string }>(AUTH_ERP + '/desafios', { finalidade });
  }

  renovarErp(operacao: string, interativa: boolean) {
    return this.comandoErp<AcessoErp>(AUTH_ERP + '/refresh', { operacao, interativa });
  }

  logoutErp() {
    return this.comandoErp<void>(AUTH_ERP + '/logout', {});
  }

  diagnosticoErp() {
    return this.http.get<DiagnosticoIdentidade>(CONTA_ERP, { context: this.silencioso });
  }

  comandoErp<T>(rota: string, body: object, method = 'POST'): Observable<T> {
    const headers = { 'X-Identidade-ERP': '1' };
    return this.http.get<{ valor: string }>(AUTH_ERP + '/csrf', { headers, context: this.silencioso }).pipe(
      timeout(8_000),
      switchMap(({ valor }) => this.http.request<T>(method, rota, {
        body, context: new HttpContext().set(SILENT_REQUEST, true).set(COMANDO_IDENTIDADE_ERP, true),
        headers: new HttpHeaders({ 'X-CSRF-ERP': valor, 'Content-Type': 'application/json' }),
      }).pipe(timeout(8_000))),
    );
  }

}
