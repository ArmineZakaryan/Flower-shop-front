import {ChangeDetectorRef, Component, NgZone} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {Router} from '@angular/router';
import {UserService} from '../../../services/user.service';
import {LoginUser} from '../../../model/login-user.model';
import {UserAuthResponse} from '../../../model/user-auth-response.model';
import {FooterComponent} from '../../footer.component';
import {HeaderComponent} from '../../header.component';
import {AuthService} from '../../../services/auth.service';
import {BehaviorSubject} from 'rxjs';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, HeaderComponent, FooterComponent],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  email: string = '';
  password: string = '';
  errorMessage$ = new BehaviorSubject<string>('');
  errorTitle$ = new BehaviorSubject<string>('Login Failed');
  errorMessage = '';
  isAuthenticated = false;
  showPassword: boolean = false;

  constructor(private userService: UserService, private router: Router, private authService: AuthService, private cdr: ChangeDetectorRef, private zone: NgZone) {
    this.isAuthenticated = this.authService.isLoggedIn();
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }


  onLogin(event?: Event): void {
    if (event) {
      event.preventDefault();
    }

    this.clearError();

    console.log('Login attempt with email:', this.email);

    if (!this.email || !this.password) {
      this.errorMessage = 'Please enter email and password';
      this.errorTitle$.next('Validation Error');
      this.errorMessage$.next('Please enter email and password');
      return;
    }

    const loginRequest: LoginUser = {
      email: this.email,
      password: this.password
    };

    console.log('Sending login request for email:', this.email);

    this.userService.login(loginRequest).subscribe({
      next: (response: UserAuthResponse) => {
        console.log('Full login response:', response);
        console.log('Response userType:', response.userType);
        console.log('Response keys:', Object.keys(response));

        this.authService.setToken(response.token);

        const userToStore = {
          id: response.userId,
          name: response.name,
          surname: response.surname,
          username: response.username,
          email: response.email,
          userType: response.userType,
          userId: response.userId
        };

        console.log('User to store:', userToStore);
        this.authService.setUser(userToStore);

        // Redirect admin users to admin page
        if (response.userType === 'ADMIN') {
          console.log('Admin user detected, redirecting to admin page');
          this.router.navigate(['/admin']);
        } else {
          console.log('Regular user detected, redirecting to home');
          this.router.navigate(['/']);
        }
      },
      error: (err) => {
        console.error('Login error:', err);

        if (err.status === 401) {
          this.errorMessage = 'Invalid email or password';
          this.errorTitle$.next('Login Failed');
          this.errorMessage$.next('Invalid email or password');
        } else if (err.status === 400) {
          this.errorMessage = 'Please check your input and try again';
          this.errorTitle$.next('Validation Error');
          this.errorMessage$.next('Please check your input and try again');
        } else if (err.status === 403) {
          this.errorMessage = 'Account is disabled. Please contact support';
          this.errorTitle$.next('Access Denied');
          this.errorMessage$.next('Account is disabled. Please contact support');
        } else if (err.status === 0) {
          this.errorMessage = 'Network error. Please check your connection';
          this.errorTitle$.next('Network Error');
          this.errorMessage$.next('Network error. Please check your connection');
        } else {
          this.errorMessage = 'Login failed. Please try again later';
          this.errorTitle$.next('Login Failed');
          this.errorMessage$.next('Login failed. Please try again later');
        }

        console.log('Error message set:', this.errorMessage);
      }
    });
  }

  clearError(): void {
    this.errorMessage = '';
    this.errorMessage$.next('');
    this.errorTitle$.next('Login Failed');
  }

  onRegisterClick(): void {
    this.router.navigate(['/register']);
  }
}
