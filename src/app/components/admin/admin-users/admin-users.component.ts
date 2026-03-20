import {ChangeDetectorRef, Component, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {Router} from '@angular/router';
import {FormsModule} from '@angular/forms';
import {HeaderComponent} from '../../header.component';
import {FooterComponent} from '../../footer.component';
import {UserService} from '../../../services/user.service';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule, HeaderComponent, FooterComponent],
  templateUrl: './admin-users.component.html',
  styleUrls: ['./admin-users.component.css']
})
export class AdminUsersComponent implements OnInit {
  users: any[] = [];
  filteredUsers: any[] = [];
  loading = true;
  error: string | null = null;
  searchTerm = '';

  constructor(
    private userService: UserService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
  }

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    console.log('Loading users...');
    this.loading = true;
    this.error = null;

    this.userService.getAllUsers().subscribe({
      next: (users) => {
        console.log('Users loaded successfully:', users);
        this.users = Array.isArray(users) ? users : [];
        this.filterUsers();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading users:', err);
        this.error = 'Failed to load users: ' + (err.message || err.statusText || 'Unknown error');
        this.users = [];
        this.filteredUsers = [];
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  filterUsers(): void {
    console.log('Filtering users with term:', this.searchTerm);

    if (!this.searchTerm || this.searchTerm.trim() === '') {
      this.filteredUsers = [...this.users];
    } else {
      const term = this.searchTerm.toLowerCase().trim();

      this.filteredUsers = this.users.filter(user =>
        user.username?.toLowerCase().includes(term) ||
        user.email?.toLowerCase().includes(term) ||
        user.name?.toLowerCase().includes(term) ||
        user.surname?.toLowerCase().includes(term) ||
        user.userType?.toLowerCase().includes(term)
      );
    }

    console.log('Filtered users count:', this.filteredUsers.length);
  }

  onSearch(): void {
    this.filterUsers();
  }

  deleteUser(userId: number): void {
    if (confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      this.userService.delete(userId).subscribe({
        next: () => {
          this.users = this.users.filter(user => user.id !== userId);
          this.filterUsers();
          alert('User deleted successfully');
        },
        error: (err) => {
          alert('Failed to delete user: ' + err.error?.message || 'Unknown error');
          console.error('Error deleting user:', err);
        }
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/admin']);
  }
}
