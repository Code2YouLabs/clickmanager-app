import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthTokenStorageService {
  private readonly ACCESS_TOKEN_KEY = 'auth_token';
  private readonly REFRESH_TOKEN_KEY = 'refresh_token';
  private storage: Storage = sessionStorage;
  private accessMemoria: string | null = null;

  constructor() {
    if (environment.identidadeErpIsolada) {
      try { this.limparTokens(); } catch { /* A coordenação de sessão validará o armazenamento ao autenticar. */ }
      return;
    }
    // If the user chose "remember me" previously, default to localStorage.
    if (localStorage.getItem(this.ACCESS_TOKEN_KEY)) {
      this.storage = localStorage;
    }
  }

  usarLocalStorage(): void {
    this.storage = localStorage;
  }

  usarSessionStorage(): void {
    this.storage = sessionStorage;
  }

  salvarTokens(accessToken: string, refreshToken: string): void {
    if (environment.identidadeErpIsolada) {
      this.accessMemoria = accessToken;
      return;
    }
    this.storage.setItem(this.ACCESS_TOKEN_KEY, accessToken);
    this.storage.setItem(this.REFRESH_TOKEN_KEY, refreshToken);
  }

  atualizarAccessToken(token: string): void {
    if (environment.identidadeErpIsolada) {
      this.accessMemoria = token;
      return;
    }
    this.storage.setItem(this.ACCESS_TOKEN_KEY, token);
  }

  getAccessToken(): string | null {
    if (environment.identidadeErpIsolada) return this.accessMemoria;
    return this.storage.getItem(this.ACCESS_TOKEN_KEY) || localStorage.getItem(this.ACCESS_TOKEN_KEY) || sessionStorage.getItem(this.ACCESS_TOKEN_KEY);
  }

  getRefreshToken(): string | null {
    if (environment.identidadeErpIsolada) return null;
    return this.storage.getItem(this.REFRESH_TOKEN_KEY) || localStorage.getItem(this.REFRESH_TOKEN_KEY) || sessionStorage.getItem(this.REFRESH_TOKEN_KEY);
  }

  getToken(): string | null {
    return this.getAccessToken();
  }

  limparTokens(): void {
    this.accessMemoria = null;
    localStorage.removeItem(this.ACCESS_TOKEN_KEY);
    sessionStorage.removeItem(this.ACCESS_TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_TOKEN_KEY);
    sessionStorage.removeItem(this.REFRESH_TOKEN_KEY);
  }

  // Mantém compatibilidade com o nome antigo.
  limparToken(): void {
    this.limparTokens();
  }
}
