import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AuthTokenStorageService {
  private accessMemoria: string | null = null;

  constructor() {
    for (const tipo of ['localStorage', 'sessionStorage'] as const) {
      try {
        window[tipo].removeItem('auth_token');
        window[tipo].removeItem('refresh_token');
      } catch {
        // A coordenação de sessões verifica a disponibilidade do armazenamento.
      }
    }
  }

  atualizarAccessToken(token: string): void { this.accessMemoria = token; }
  getAccessToken(): string | null { return this.accessMemoria; }
  getToken(): string | null { return this.accessMemoria; }
  limparTokens(): void { this.accessMemoria = null; }
  limparToken(): void { this.limparTokens(); }
}
