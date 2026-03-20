import {Component, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {Router} from '@angular/router';
import {HeaderComponent} from '../header.component';
import {FooterComponent} from '../footer.component';
import {AuthService} from '../../services/auth.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, HeaderComponent, FooterComponent],
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent implements OnInit {
  currentUser: any = null;
  isLoading = true;

  constructor(private authService: AuthService, private router: Router) {
  }

  ngOnInit(): void {
    this.checkAdminAccess();
  }

  checkAdminAccess(): void {
    const user = this.authService.getUser();

    if (!user) {
      console.log('No user found, redirecting to login');
      this.router.navigate(['/login']);
      return;
    }

    console.log('Current user:', user);
    console.log('User type:', user.userType);

    if (user.userType === 'admin' || user.userType === 'ADMIN') {
      console.log('Admin access granted');
      this.currentUser = user;
      this.isLoading = false;
    } else {
      console.log('Access denied - not admin');
      this.router.navigate(['/']);
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  navigateToUsers(): void {
    this.router.navigate(['/admin/users']);
  }

  navigateToProducts(): void {
    this.router.navigate(['/admin/products']);
  }

  navigateToOrders(): void {
    this.router.navigate(['/admin/orders']);
  }

  navigateToCategories(): void {
    this.router.navigate(['/admin/categories']);
  }
}
