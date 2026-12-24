import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from 'src/app/services/api.service';

export interface EmailServidorConfigRequest {
  id?: number;
  host: string;
  porta: number;
  usuario: string;
  senha?: string;
  remetente: string;
  usarSsl: boolean;
}

export interface EmailServidorConfig extends Omit<EmailServidorConfigRequest, 'senha'> {
  senhaConfigurada: boolean;
}

export interface EmailServidorTesteRequest extends EmailServidorConfigRequest {
  emailDestino: string;
  mensagem: string;
}

@Injectable({ providedIn: 'root' })
export class EmailServidorService {
  private readonly endpoint = 'api/config/email-servidor';

  constructor(private api: ApiService) {}

  obter(): Observable<EmailServidorConfig | null> {
    return this.api.get<EmailServidorConfig | null>(this.endpoint);
  }

  salvar(config: EmailServidorConfigRequest): Observable<EmailServidorConfig> {
    return this.api.post<EmailServidorConfig>(this.endpoint, config);
  }

  atualizar(config: EmailServidorConfigRequest): Observable<EmailServidorConfig> {
    return this.api.put<EmailServidorConfig>(this.endpoint, config);
  }

  testarEnvio(payload: EmailServidorTesteRequest): Observable<void> {
    return this.api.post<void>(`${this.endpoint}/teste`, payload);
  }
}
