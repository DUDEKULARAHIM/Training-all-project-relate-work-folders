import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../services/auth';
import { UserRole } from '../../models/user.model';

@Component({
    selector: 'app-register',
    imports: [FormsModule, RouterLink],
    templateUrl: './register.html',
    styleUrl: './register.css',
})
export class Register {
    private auth = inject(AuthService);
    private router = inject(Router);

    name = signal('');
    email = signal('');
    password = signal('');
    phone = signal('');
    showPassword = signal(false);

    loading = signal(false);
    error = signal<string | null>(null);
    success = signal<string | null>(null);

    submit(): void {
        const name = this.name().trim();
        const email = this.email().trim();
        const password = this.password();
        const phone = this.phone().trim();

        if (!name || !email || !password) {
            this.error.set('Name, email, and password are required.');
            return;
        }

        this.error.set(null);
        this.success.set(null);
        this.loading.set(true);

        this.auth.register({
            name,
            email,
            password,
            roleName: UserRole.Patient,
            phone: phone || undefined
        }).subscribe({
            next: res => {
                this.loading.set(false);
                this.success.set(res?.message ?? 'Registered. You can sign in now.');
                setTimeout(() => this.router.navigate(['/login']), 1200);
            },
            error: (err: HttpErrorResponse) => {
                this.loading.set(false);
                this.error.set(this.extractError(err, 'Registration failed.'));
            }
        });
    }

    toggleShow(): void {
        this.showPassword.update(v => !v);
    }

    private extractError(err: HttpErrorResponse, fallback: string): string {
        if (!err) return fallback;
        if (err.status === 0) return 'Cannot reach the API. Is the backend running?';
        if (err.status === 401) return 'You must be signed in (as Admin or Patient) to register a user.';
        if (err.status === 403) return 'Your role is not allowed to register users.';
        const body: any = err.error;
        if (typeof body === 'string') return body;
        if (body?.error) return body.error;
        if (body?.message) return body.message;
        return `${fallback} (${err.status}).`;
    }
}
