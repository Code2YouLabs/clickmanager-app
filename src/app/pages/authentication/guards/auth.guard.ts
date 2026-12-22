import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AuthService } from '../../../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  constructor(private router: Router, private authService: AuthService) {}

  canActivate(): Observable<boolean | UrlTree> {
      return this.authService.restaurarSessao().pipe(catchError(erro => {
        if ([401, 409, 412].includes(erro?.status)) {
          return of(this.router.createUrlTree(['/authentication/login']));
        }
        return of(this.router.createUrlTree(['/authentication/maintenance']));
    }));
  }
}
