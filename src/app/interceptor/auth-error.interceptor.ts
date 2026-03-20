import {HttpEvent, HttpHandlerFn, HttpInterceptorFn, HttpRequest} from '@angular/common/http';
import {Router} from '@angular/router';
import {Observable, throwError} from 'rxjs';
import {catchError} from 'rxjs/operators';
import {inject} from '@angular/core';
import {AuthService} from '../services/auth.service';

export const authErrorInterceptor: HttpInterceptorFn = (
  req: HttpRequest<any>,
  next: HttpHandlerFn
): Observable<HttpEvent<any>> => {
  const router = inject(Router);
  const authService = inject(AuthService);

  return next(req).pipe(
    catchError((error: any) => {
      if (error.status === 401) {
        authService.clearAuthData();

        const isLoginRequest = req.url.includes('/users/login');

        if (!isLoginRequest) {
          router.navigate(['/login']);
        }
      }

      return throwError(() => error);
    })
  );
};
