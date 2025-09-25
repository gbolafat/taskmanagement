import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { ThemeService } from '../../services/theme.service';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/task.model';

@Component({
  selector: 'app-sidebar',
  standalone: false,
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css'
})
export class SidebarComponent implements OnInit {
  isCollapsed = false;
  isMobileOpen = false;
  currentUser: User | null = null;

  @Output() collapsedChange = new EventEmitter<boolean>();

  menuItems = [
    {
      label: 'Dashboard',
      icon: 'dashboard',
      route: '/dashboard',
      active: true
    },
    {
      label: 'Tasks',
      icon: 'tasks',
      route: '/tasks',
      active: false
    },
    {
      label: 'Audit Logs',
      icon: 'audit',
      route: '/audit-logs',
      active: false,
      roles: ['owner', 'admin']
    }
  ];

  constructor(
    public themeService: ThemeService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });
  }

  toggleSidebar() {
    this.isCollapsed = !this.isCollapsed;
    this.collapsedChange.emit(this.isCollapsed);
    if (window.innerWidth < 1024) { // lg breakpoint
      this.isMobileOpen = false;
    }
  }

  toggleMobileSidebar() {
    this.isMobileOpen = !this.isMobileOpen;
  }

  closeMobileSidebar() {
    this.isMobileOpen = false;
  }

  toggleTheme() {
    this.themeService.toggleTheme();
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  setActiveMenuItem(route: string) {
    this.menuItems.forEach(item => {
      item.active = item.route === route;
    });
  }

  hasRequiredRole(roles: string[]): boolean {
    if (!this.currentUser || !this.currentUser.roles) return false;
    return this.currentUser.roles.some(role => roles.includes(role.name.toLowerCase()));
  }
}
