import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError, of } from 'rxjs';
import { map, catchError, tap, switchMap } from 'rxjs/operators';
import { User, LoginResponse, AuthTokens } from '../models/task.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly API_URL = 'http://localhost:3007/api';
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  private refreshTokenTimeout?: number;

  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    this.initializeAuthState();
  }

  private initializeAuthState(): void {
    // Check for stored tokens and user
    const tokens = this.getStoredTokens();
    const storedUser = localStorage.getItem('currentUser');

    if (tokens && storedUser && this.isTokenValid(tokens)) {
      const user = JSON.parse(storedUser);
      this.currentUserSubject.next(user);
      this.scheduleTokenRefresh(tokens.expiresAt);
    } else {
      // Clear invalid tokens
      this.clearStoredTokens();
    }
  }

  private isTokenValid(tokens: AuthTokens): boolean {
    return tokens.expiresAt > Date.now();
  }

  private getStoredTokens(): AuthTokens | null {
    const tokensStr = localStorage.getItem('authTokens');
    return tokensStr ? JSON.parse(tokensStr) : null;
  }

  private storeTokens(tokens: AuthTokens): void {
    localStorage.setItem('authTokens', JSON.stringify(tokens));
  }

  private clearStoredTokens(): void {
    localStorage.removeItem('authTokens');
    localStorage.removeItem('currentUser');
    if (this.refreshTokenTimeout) {
      clearTimeout(this.refreshTokenTimeout);
    }
  }

  private scheduleTokenRefresh(expiresAt: number): void {
    // Refresh token 5 minutes before expiry
    const refreshTime = expiresAt - Date.now() - (5 * 60 * 1000);

    if (refreshTime > 0) {
      this.refreshTokenTimeout = window.setTimeout(() => {
        this.refreshToken().subscribe();
      }, refreshTime);
    }
  }

  private decodeToken(token: string): any {
    try {
      const payload = token.split('.')[1];
      const decodedPayload = atob(payload);
      return JSON.parse(decodedPayload);
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  }

  login(email: string, password: string): Observable<{ user: User; tokens: AuthTokens } | null> {
    return this.http.post<LoginResponse>(`${this.API_URL}/auth/login`, { email, password }).pipe(
      map(response => {
        // Decode the JWT to get expiration time
        const decodedToken = this.decodeToken(response.access_token);
        if (!decodedToken || !decodedToken.exp) {
          throw new Error('Invalid token format');
        }

        const tokens: AuthTokens = {
          accessToken: response.access_token,
          expiresAt: decodedToken.exp * 1000 // Convert to milliseconds
        };

        // Store tokens and user
        this.storeTokens(tokens);
        localStorage.setItem('currentUser', JSON.stringify(response.user));

        // Update state
        this.currentUserSubject.next(response.user);
        this.scheduleTokenRefresh(tokens.expiresAt);

        return { user: response.user, tokens };
      }),
      catchError((error: HttpErrorResponse) => {
        console.error('Login error:', error);
        return throwError(() => new Error(error.error?.message || 'Login failed'));
      })
    );
  }

  refreshToken(): Observable<AuthTokens | null> {
    const currentTokens = this.getStoredTokens();
    if (!currentTokens) {
      return of(null);
    }

    // TODO: Implement refresh token endpoint when backend supports it
    // For now, just return current tokens if still valid
    if (this.isTokenValid(currentTokens)) {
      this.scheduleTokenRefresh(currentTokens.expiresAt);
      return of(currentTokens);
    }

    return of(null);
  }

  logout(): void {
    this.clearStoredTokens();
    this.currentUserSubject.next(null);
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  isAuthenticated(): boolean {
    const tokens = this.getStoredTokens();
    return tokens !== null && this.isTokenValid(tokens) && this.currentUserSubject.value !== null;
  }

  getAccessToken(): string | null {
    const tokens = this.getStoredTokens();
    return tokens && this.isTokenValid(tokens) ? tokens.accessToken : null;
  }

  getToken(): string | null {
    // For backward compatibility
    return this.getAccessToken();
  }

  hasPermission(permission: string): boolean {
    const user = this.getCurrentUser();
    if (!user || !user.roles || user.roles.length === 0) return false;

    // Check if any of the user's roles has the required permission
    // For now, use role-based checks (can be enhanced with actual permission checking later)
    const roleNames = user.roles.map(role => role.name.toLowerCase());

    switch (permission.toLowerCase()) {
      case 'create-task':
      case 'edit-task':
        return roleNames.includes('owner') || roleNames.includes('admin');
      case 'delete-task':
        return roleNames.includes('owner');
      case 'view-audit':
        return roleNames.includes('owner') || roleNames.includes('admin');
      case 'manage-users':
        return roleNames.includes('owner');
      case 'view-all':
        return roleNames.includes('owner') || roleNames.includes('admin') || roleNames.includes('viewer');
      default:
        return false;
    }
  }

  // Helper method to get user role (primary role)
  getUserRole(): string {
    const user = this.getCurrentUser();
    if (!user || !user.roles || user.roles.length === 0) return 'viewer';
    return user.roles[0].name.toLowerCase();
  }
}
