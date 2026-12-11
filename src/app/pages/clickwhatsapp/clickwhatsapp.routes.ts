import { inject } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from 'src/app/services/auth.service';
import { ClickWhatsAppService } from './clickwhatsapp.service';
import type { ClickWhatsAppPage } from './clickwhatsapp.page';

const loadComponent = () => import('./clickwhatsapp.page').then(m => m.ClickWhatsAppPage);
const sair = (page: ClickWhatsAppPage) => page.podeSair();

const moduloVisivel: CanActivateFn = () => {
  const destino = inject(Router).parseUrl(inject(AuthService).getDefaultRouteForUsuario());
  return inject(ClickWhatsAppService).visibilidade().pipe(
    map(({ visivel }) => visivel || destino),
    catchError(() => of(destino)),
  );
};

export const CLICKWHATSAPP_ROUTES: Routes = [
  { path: '', pathMatch: 'full', loadComponent, canActivate: [moduloVisivel], data: { title: 'ClickWhatsApp', area: 'visao' } },
  { path: 'mensagens', loadComponent, canActivate: [moduloVisivel], data: { title: 'Mensagens', area: 'mensagens' } },
  { path: 'automacoes', loadComponent, canActivate: [moduloVisivel], canDeactivate: [sair], data: { title: 'Automações de Pedidos', area: 'automacoes' } },
  { path: 'configuracoes', loadComponent, canActivate: [moduloVisivel], data: { title: 'Configurações do ClickWhatsApp', area: 'configuracoes' } },
];
