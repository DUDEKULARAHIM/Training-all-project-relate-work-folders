import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../services/auth';

@Component({
    selector: 'app-login',
    imports: [FormsModule, RouterLink],
    templateUrl: './login.html',
    styleUrl: './login.css',
})
export class Login {
    private auth = inject(AuthService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);

    email = signal('');
    password = signal('');
    showPassword = signal(false);
    loading = signal(false);
    error = signal<string | null>(null);

    submit(): void {
        const email = this.email().trim();
        const password = this.password();
        if (!email || !password) {
            this.error.set('Please enter your email and password.');
            return;
        }
        this.error.set(null);
        this.loading.set(true);
        this.auth.login({ email, password }).subscribe({
            next: () => {
                this.loading.set(false);
                const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') ?? '/appointments';
                this.router.navigateByUrl(returnUrl);
            },
            error: (err: HttpErrorResponse) => {
                this.loading.set(false);
                this.error.set(this.extractError(err, 'Login failed. Please try again.'));
            }
        });
    }

    toggleShow(): void {
        this.showPassword.update(v => !v);
    }

    private extractError(err: HttpErrorResponse, fallback: string): string {
        if (!err) return fallback;
        if (err.status === 0) return 'Cannot reach the API. Is the backend running?';
        if (err.status === 401) {
            const body: any = err.error;
            if (typeof body === 'string') return body;
            return 'Invalid email or password.';
        }
        const body: any = err.error;
        if (typeof body === 'string') return body;
        if (body?.error) return body.error;
        if (body?.message) return body.message;
        return fallback;
    }
}
