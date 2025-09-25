import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';

interface AuditLog {
  id: string;
  action: string;
  resource: string;
  resourceId?: string;
  oldData?: any;
  newData?: any;
  description?: string;
  createdAt: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
}

interface AuditStats {
  totalLogs: number;
  actionStats: Array<{ action: string; count: number }>;
  resourceStats: Array<{ resource: string; count: number }>;
}

interface AuditResponse {
  logs: AuditLog[];
  stats: AuditStats;
  pagination: {
    limit: number;
    offset: number;
    hasMore: boolean;
  };
}

@Component({
  selector: 'app-audit-logs',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  templateUrl: './audit-logs.component.html',
  styleUrl: './audit-logs.component.css'
})
export class AuditLogsComponent implements OnInit {
  auditLogs: AuditLog[] = [];
  stats: AuditStats | null = null;
  loading = false;
  error: string | null = null;

  private apiUrl = 'http://localhost:3007/api';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.loadAuditLogs();
  }

  loadAuditLogs() {
    this.loading = true;
    this.error = null;

    this.http.get<AuditResponse>(`${this.apiUrl}/audit-logs`).subscribe({
      next: (response) => {
        this.auditLogs = response.logs;
        this.stats = response.stats;
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Failed to load audit logs';
        this.loading = false;
        console.error('Error loading audit logs:', error);
      }
    });
  }

  formatAction(action: string): string {
    return action.charAt(0).toUpperCase() + action.slice(1).toLowerCase();
  }

  formatResource(resource: string): string {
    return resource.charAt(0).toUpperCase() + resource.slice(1).toLowerCase().replace('_', ' ');
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleString();
  }

  getActionColor(action: string): string {
    switch (action.toLowerCase()) {
      case 'create': return 'text-green-600 bg-green-100';
      case 'update': return 'text-blue-600 bg-blue-100';
      case 'delete': return 'text-red-600 bg-red-100';
      case 'login': return 'text-purple-600 bg-purple-100';
      case 'logout': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  }

  getResourceColor(resource: string): string {
    switch (resource.toLowerCase()) {
      case 'task': return 'text-blue-600 bg-blue-100';
      case 'user': return 'text-green-600 bg-green-100';
      case 'organization': return 'text-purple-600 bg-purple-100';
      case 'auth': return 'text-orange-600 bg-orange-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  }
}
