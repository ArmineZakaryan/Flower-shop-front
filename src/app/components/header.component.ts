import {Component, OnInit} from '@angular/core';
import {RouterLink} from '@angular/router';
import {AuthService} from '../services/auth.service';
import {CommonModule} from '@angular/common';

@Component({
  selector: 'app-header',
  standalone: true,
  templateUrl: './header.component.html',
  imports: [
    RouterLink,
    CommonModule
  ],
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit {
  currentUser: any = null;
  isAdmin = false;

  constructor(private authService: AuthService) {
  }

  ngOnInit(): void {
    this.checkCurrentUser();
  }

  checkCurrentUser(): void {
    this.currentUser = this.authService.getUser();
    this.isAdmin = this.currentUser?.userType === 'admin' || this.currentUser?.userType === 'ADMIN';
  }
}
