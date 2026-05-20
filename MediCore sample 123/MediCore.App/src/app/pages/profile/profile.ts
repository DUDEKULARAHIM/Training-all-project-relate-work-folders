import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../services/auth';
import { UserService } from '../../services/user.service';

@Component({
    selector: 'app-profile',
    imports: [FormsModule],
    templateUrl: './profile.html',
    styleUrl: './profile.css',
})
export class Profile {
    private auth = inject(AuthService);
    private userService = inject(UserService);

    currentUser = this.auth.currentUser;

    email = signal('');
    newPassword = signal('');
    confirmPassword = signal('');
    show = signal(false);
    submitting = signal(false);
    error = signal<string | null>(null);
    info = signal<string | null>(null);

    ngOnInit(): void {
        const u = this.currentUser();
        if (u?.email) this.email.set(u.email);
    }

    submit(): void {
        const email = this.email().trim();
        const newPassword = this.newPassword();
        const confirmPassword = this.confirmPassword();
        if (!email || !newPassword || !confirmPassword) {
            this.error.set('All fields are required.');
            return;
        }
        if (newPassword !== confirmPassword) {
            this.error.set('Passwords do not match.');
            return;
        }
        this.error.set(null);
        this.info.set(null);
        this.submitting.set(true);
        this.userService.forgotPassword({ email, newPassword, confirmPassword }).subscribe({
            next: msg => {
                this.info.set(msg || 'Password updated.');
                this.newPassword.set('');
                this.confirmPassword.set('');
                this.submitting.set(false);
            },
            error: (err: HttpErrorResponse) => {
                this.error.set(this.extract(err, 'Password reset failed'));
                this.submitting.set(false);
            }
        });
    }

    logout(): void { this.auth.logout(); }

    private extract(err: HttpErrorResponse, fallback: string): string {
        if (!err) return fallback;
        if (err.status === 0) return 'Cannot reach the API.';
        const body: any = err.error;
        if (typeof body === 'string') return body;
        if (body?.error) return body.error;
        if (body?.message) return body.message;
        return `${fallback} (${err.status}).`;
    }
}
