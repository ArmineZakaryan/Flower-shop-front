import {Injectable} from '@angular/core';
import {Router} from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly TOKEN_KEY = 'auth_token';
  private readonly USER_KEY = 'current_user';

  constructor(private router?: Router) {
  }

  setToken(token: string): void {
    try {
      sessionStorage.setItem(this.TOKEN_KEY, token);
      console.log('AuthService: Token stored in sessionStorage');
    } catch (error) {
      console.error('AuthService: Error storing token:', error);
      localStorage.setItem(this.TOKEN_KEY, token);
    }
  }

  getToken(): string | null {
    try {
      const token = sessionStorage.getItem(this.TOKEN_KEY);
      if (token) {
        console.log('AuthService: Token retrieved from sessionStorage');
        return token;
      }
      const fallbackToken = localStorage.getItem(this.TOKEN_KEY);
      if (fallbackToken) {
        console.log('AuthService: Token retrieved from localStorage fallback');
        return fallbackToken;
      }
      return null;
    } catch (error) {
      console.error('AuthService: Error retrieving token:', error);
      return null;
    }
  }

  removeToken(): void {
    try {
      sessionStorage.removeItem(this.TOKEN_KEY);
      console.log('AuthService: Token removed from sessionStorage');
    } catch (error) {
      console.error('AuthService: Error removing from sessionStorage:', error);
    }
    localStorage.removeItem(this.TOKEN_KEY);
    console.log('AuthService: Token removed from localStorage');
  }

  setUser(user: any): void {
    try {
      sessionStorage.setItem(this.USER_KEY, JSON.stringify(user));
      console.log('AuthService: User stored in sessionStorage');
    } catch (error) {
      console.error('AuthService: Error storing user:', error);
      localStorage.setItem(this.USER_KEY, JSON.stringify(user));
    }
  }

  getUser(): any | null {
    try {
      const user = sessionStorage.getItem(this.USER_KEY);
      if (user) {
        console.log('AuthService: User retrieved from sessionStorage');
        return JSON.parse(user);
      }
      const fallbackUser = localStorage.getItem(this.USER_KEY);
      if (fallbackUser) {
        console.log('AuthService: User retrieved from localStorage fallback');
        return JSON.parse(fallbackUser);
      }
      return null;
    } catch (error) {
      console.error('AuthService: Error retrieving user:', error);
      return null;
    }
  }

  removeUser(): void {
    try {
      sessionStorage.removeItem(this.USER_KEY);
      console.log('AuthService: User removed from sessionStorage');
    } catch (error) {
      console.error('AuthService: Error removing user from sessionStorage:', error);
    }
    localStorage.removeItem(this.USER_KEY);
    console.log('AuthService: User removed from localStorage');
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    const user = this.getUser();
    const isLoggedIn = !!token && !!user;
    console.log('AuthService: Login status check:', {hasToken: !!token, hasUser: !!user, isLoggedIn});
    return isLoggedIn;
  }

  logout(): void {
    console.log('AuthService: Logging out user...');
    this.removeToken();
    this.removeUser();
    if (this.router) {
      this.router.navigate(['/login']);
    }
  }

  clearAuthData(): void {
    console.log('AuthService: Clearing all auth data...');
    this.removeToken();
    this.removeUser();

    localStorage.removeItem('jwtToken');
    localStorage.removeItem('user');
    sessionStorage.removeItem('jwtToken');
    sessionStorage.removeItem('user');
  }
}
