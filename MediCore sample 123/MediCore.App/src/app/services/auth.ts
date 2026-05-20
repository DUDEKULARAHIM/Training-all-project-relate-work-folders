import { Injectable, inject, signal, computed, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import {
    CurrentUser,
    TokenResponse,
    UserLogin,
    UserRegister,
    UserRole,
} from '../models/user.model';

// NOTE: must match the literal key read by auth-interceptor.ts
const TOKEN_KEY = 'TOKEN_KEY';
const REFRESH_KEY = 'REFRESH_TOKEN';

@Injectable({ providedIn: 'root' })
export class AuthService {
    private http = inject(HttpClient);
    private router = inject(Router);
    private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    private readonly authBase = `${environment.apiUrl}v1/Auth`;
    private readonly userBase = `${environment.apiUrl}v1/User`;

    private accessToken = signal<string | null>(this.readToken());

    readonly currentUser = computed<CurrentUser | null>(() => {
        const token = this.accessToken();
        return token ? this.decodeUser(token) : null;
    });

    readonly isAuthenticated = computed(() => this.accessToken() !== null);

    login(credentials: UserLogin): Observable<TokenResponse> {
        return this.http.post<TokenResponse>(`${this.authBase}/login`, credentials).pipe(
            tap(tokens => this.storeTokens(tokens))
        );
    }

    register(payload: UserRegister): Observable<{ message: string }> {
        return this.http.post<{ message: string }>(`${this.userBase}/register`, payload);
    }

    logout(): void {
        if (this.isBrowser) {
            try {
                localStorage.removeItem(TOKEN_KEY);
                localStorage.removeItem(REFRESH_KEY);
            } catch {}
        }
        this.accessToken.set(null);
        this.router.navigate(['/login']);
    }

    storeTokens(tokens: TokenResponse): void {
        if (this.isBrowser) {
            try {
                localStorage.setItem(TOKEN_KEY, tokens.accessToken);
                localStorage.setItem(REFRESH_KEY, tokens.refreshToken);
            } catch {}
        }
        this.accessToken.set(tokens.accessToken);
    }

    getAccessToken(): string | null {
        return this.accessToken();
    }

    private readToken(): string | null {
        if (!this.isBrowser) return null;
        try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
    }

    private decodeUser(token: string): CurrentUser | null {
        try {
            const parts = token.split('.');
            if (parts.length < 2) return null;
            const payload = parts[1].replace(/-/g, '+').replace(/_/g, '/');
            const padded = payload + '='.repeat((4 - payload.length % 4) % 4);
            const json = JSON.parse(atob(padded));
            const userId = parseInt(
                json['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] ?? '0',
                10
            );
            const email = json['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'] ?? '';
            const role = json['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ?? '';
            return { userId, email, role: role as UserRole };
        } catch {
            return null;
        }
    }
}
