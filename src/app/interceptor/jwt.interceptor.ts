import {HttpEvent, HttpHandlerFn, HttpInterceptorFn, HttpRequest} from '@angular/common/http';
import {Observable} from 'rxjs';
import {inject} from '@angular/core';
import {AuthService} from '../services/auth.service';

export const jwtInterceptor: HttpInterceptorFn = (req: HttpRequest<any>, next: HttpHandlerFn): Observable<HttpEvent<any>> => {
  const isCartRequest = req.url.includes('/cart-items');
  const isFavoriteRequest = req.url.includes('/favorites');
  const isUserRequest = req.url.includes('/users');
  const isOrderRequest = req.url.includes('/orders');
  const isProductRequest = req.url.includes('/products');
  const isCategoryRequest = req.url.includes('/categories');

  const isLoginRequest = req.url.includes('/login');
  const isRegisterRequest = req.url.includes('/register');

  const shouldLog = isCartRequest || isFavoriteRequest || isUserRequest || isOrderRequest || isProductRequest || isCategoryRequest;
  const needsAuth = shouldLog && !isLoginRequest && !isRegisterRequest;

  if (shouldLog) {
    console.log('JWT Interceptor: Processing request:', req.method, req.url);
    console.log('JWT Interceptor: Needs auth:', needsAuth);
  }

  const authService = inject(AuthService);
  const token = authService.getToken();

  if (shouldLog) {
    console.log('JWT Interceptor: Token available:', !!token);
  }

  if (token && needsAuth) {
    const authReq = req.clone({
      headers: req.headers.set('Authorization', `Bearer ${token}`)
    });

    if (shouldLog) {
      console.log('JWT Interceptor: Authorization header added');
    }

    return next(authReq);
  } else {
    if (shouldLog && needsAuth) {
      console.log('JWT Interceptor: No token found, request may fail');
    }
  }

  return next(req);
};
