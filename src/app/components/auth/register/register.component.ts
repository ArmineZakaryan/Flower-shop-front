import {Component} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {Router} from '@angular/router';
import {UserService} from '../../../services/user.service';
import {SaveUserRequest} from '../../../model/save-user-request.model';
import {User} from '../../../model/User';
import {UserType} from '../../../model/enums/user-type.enum';
import {FooterComponent} from '../../footer.component';
import {HeaderComponent} from '../../header.component';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, HeaderComponent, FooterComponent],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  name: string = '';
  surname: string = '';
  username: string = '';
  email: string = '';
  password: string = '';
  errorMessage: string = '';
  showPassword: boolean = false;

  constructor(private userService: UserService, private router: Router) {
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  onRegister(event?: Event): void {
    // Prevent default form submission
    if (event) {
      event.preventDefault();
    }

    if (!this.name || !this.surname || !this.username || !this.email || !this.password) {
      this.errorMessage = 'Please fill in all required fields';
      return;
    }

    const registerRequest: SaveUserRequest = {
      name: this.name,
      surname: this.surname,
      username: this.username,
      email: this.email,
      password: this.password,
      userType: UserType.User
    };

    this.userService.registerUser(registerRequest).subscribe({
      next: (user: User) => {
        console.log('Registration successful:', user);
        // Show success message before redirecting
        this.errorMessage = '';
        alert('Registration successful! Please login with your new account.');
        this.router.navigate(['/login']);
      },
      error: (err) => {
        console.error('Registration error:', err);
        console.error('Error status:', err.status);
        console.error('Error error object:', err.error);

        this.errorMessage = '';

        let errorText = '';
        if (err.error) {
          errorText = err.error.message ||
            err.error.error ||
            err.error.details ||
            err.error.title ||
            (typeof err.error === 'string' ? err.error : '') ||
            '';
        }

        const fullErrorText = (errorText + ' ' + (err.message || '')).toLowerCase();

        if (fullErrorText.includes('email') &&
          (fullErrorText.includes('already exists') ||
            fullErrorText.includes('duplicate') ||
            fullErrorText.includes('unique constraint') ||
            fullErrorText.includes('users_email_key'))) {
          this.errorMessage = 'This email is already registered. Please use a different email or try logging in.';
        } else if (fullErrorText.includes('username') &&
          (fullErrorText.includes('already exists') ||
            fullErrorText.includes('duplicate') ||
            fullErrorText.includes('unique constraint') ||
            fullErrorText.includes('users_username_key'))) {
          this.errorMessage = 'This username is already taken. Please choose a different username.';
        } else if (err.status === 400) {
          this.errorMessage = errorText || 'Invalid registration data. Please check your information and try again.';
        } else if (err.status === 409) {
          this.errorMessage = 'An account with this information already exists. Please use different details or try logging in.';
        } else if (err.status >= 500) {
          this.errorMessage = 'Server error. Please try again later.';
        } else {
          this.errorMessage = errorText || 'Registration failed. Please try again.';
        }
      }
    });
  }

  onLoginClick(): void {
    this.router.navigate(['/login']);
  }
}
