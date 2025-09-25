import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit {
  email = '';
  password = '';
  isLoading = false;
  error = '';

  // Demo credentials
  demoCredentials = [
    { email: 'owner@company.com', password: 'password123', role: 'Owner' },
    { email: 'admin@company.com', password: 'password123', role: 'Admin' },
    { email: 'admin2@company.com', password: 'password123', role: 'Admin' },
    { email: 'viewer@company.com', password: 'password123', role: 'Viewer' }
  ];

  constructor(
    private authService: AuthService,
    public themeService: ThemeService,
    private router: Router
  ) {}

  ngOnInit() {
    // Redirect if already logged in
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/dashboard']);
    }
  }

  onSubmit() {
    if (!this.email || !this.password) {
      this.error = 'Please enter both email and password';
      return;
    }

    this.isLoading = true;
    this.error = '';

    this.authService.login(this.email, this.password).subscribe({
      next: (result) => {
        this.isLoading = false;
        if (result) {
          this.router.navigate(['/dashboard']);
        } else {
          this.error = 'Invalid email or password';
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.error = 'Login failed. Please try again.';
      }
    });
  }

  useDemoCredentials(credentials: typeof this.demoCredentials[0]) {
    this.email = credentials.email;
    this.password = credentials.password;
  }

  toggleTheme() {
    this.themeService.toggleTheme();
  }
}
