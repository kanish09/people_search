import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { AuthResponse, User } from './models';

const TOKEN_KEY = 'sf_token';
const USER_KEY = 'sf_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly userSignal = signal<User | null>(this.readUser());

  readonly user = this.userSignal.asReadonly();

  constructor() {
    if (this.token()) {
      this.http.get<{ user: User }>('/api/auth/me').subscribe({
        next: (response) => this.userSignal.set(response.user),
        error: () => this.clear(),
      });
    }
  }

  token(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  register(body: { name: string; email: string; password: string; phone: string }) {
    return this.http
      .post<AuthResponse>('/api/auth/register', body)
      .pipe(tap((response) => this.persist(response)));
  }

  login(body: { email: string; password: string }) {
    return this.http
      .post<AuthResponse>('/api/auth/login', body)
      .pipe(tap((response) => this.persist(response)));
  }

  logout(): void {
    this.clear();
  }

  private persist(response: AuthResponse): void {
    localStorage.setItem(TOKEN_KEY, response.token);
    localStorage.setItem(USER_KEY, JSON.stringify(response.user));
    this.userSignal.set(response.user);
  }

  private clear(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.userSignal.set(null);
  }

  private readUser(): User | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  }
}
