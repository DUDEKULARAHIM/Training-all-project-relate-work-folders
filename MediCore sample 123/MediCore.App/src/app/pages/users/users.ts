import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { UserService } from '../../services/user.service';
import { AuthService } from '../../services/auth';
import {
    UpdateUser,
    UserRegister,
    UserResponse,
    UserRole,
} from '../../models/user.model';

@Component({
    selector: 'app-users',
    imports: [FormsModule],
    templateUrl: './users.html',
    styleUrl: './users.css',
})
export class Users {
    private userService = inject(UserService);
    private auth = inject(AuthService);

    readonly roles = Object.values(UserRole);

    users = signal<UserResponse[]>([]);
    loading = signal(false);
    error = signal<string | null>(null);
    info = signal<string | null>(null);

    editingId = signal<number | null>(null);
    editForm = signal<UpdateUser>({
        userName: '',
        roleName: UserRole.Patient,
        email: '',
        phone: '',
        status: true,
    });
    saving = signal(false);
    deletingId = signal<number | null>(null);

    // Add-user
    showAddForm = signal(false);
    addForm = signal<UserRegister>({
        name: '',
        email: '',
        password: '',
        roleName: UserRole.Patient,
        phone: '',
    });
    adding = signal(false);

    ngOnInit(): void { this.fetch(); }

    fetch(): void {
        this.reset();
        this.loading.set(true);
        this.userService.getAll().subscribe({
            next: list => { this.users.set(list ?? []); this.loading.set(false); },
            error: (err: HttpErrorResponse) => {
                this.users.set([]);
                this.error.set(this.extract(err, 'Failed to load users'));
                this.loading.set(false);
            }
        });
    }

    edit(u: UserResponse): void {
        this.editingId.set(u.userID);
        this.editForm.set({
            userName: u.userName,
            roleName: u.roleName as UserRole,
            email: u.email,
            phone: u.phone,
            status: u.status,
        });
    }

    cancelEdit(): void { this.editingId.set(null); }

    setField<K extends keyof UpdateUser>(key: K, value: UpdateUser[K]): void {
        this.editForm.update(f => ({ ...f, [key]: value }));
    }

    save(): void {
        const id = this.editingId();
        if (!id) return;
        this.reset();
        this.saving.set(true);
        this.userService.update(id, this.editForm()).subscribe({
            next: res => {
                this.info.set(res?.message ?? 'Updated.');
                this.saving.set(false);
                this.editingId.set(null);
                this.fetch();
            },
            error: (err: HttpErrorResponse) => {
                this.error.set(this.extract(err, 'Update failed'));
                this.saving.set(false);
            }
        });
    }

    toggleAddForm(): void { this.showAddForm.update(v => !v); }

    setAddField<K extends keyof UserRegister>(key: K, value: UserRegister[K]): void {
        this.addForm.update(f => ({ ...f, [key]: value }));
    }

    addUser(): void {
        const payload = this.addForm();
        if (!payload.name || !payload.email || !payload.password) {
            this.error.set('Name, email and password are required.');
            return;
        }
        this.reset();
        this.adding.set(true);
        this.auth.register({
            name: payload.name,
            email: payload.email,
            password: payload.password,
            roleName: payload.roleName,
            phone: payload.phone || undefined,
        }).subscribe({
            next: res => {
                this.info.set(res?.message ?? `User created as ${payload.roleName}.`);
                this.adding.set(false);
                this.showAddForm.set(false);
                this.addForm.set({ name: '', email: '', password: '', roleName: UserRole.Patient, phone: '' });
                this.fetch();
            },
            error: (err: HttpErrorResponse) => {
                this.error.set(this.extract(err, 'Failed to create user'));
                this.adding.set(false);
            }
        });
    }

    confirmDelete(u: UserResponse): void {
        if (!confirm(`Delete user "${u.userName}" (#${u.userID})?`)) return;
        this.reset();
        this.deletingId.set(u.userID);
        this.userService.delete(u.userID).subscribe({
            next: res => {
                this.info.set(res?.message ?? 'Deleted.');
                this.deletingId.set(null);
                this.fetch();
            },
            error: (err: HttpErrorResponse) => {
                this.error.set(this.extract(err, 'Delete failed'));
                this.deletingId.set(null);
            }
        });
    }

    private reset(): void { this.error.set(null); this.info.set(null); }

    private extract(err: HttpErrorResponse, fallback: string): string {
        if (!err) return fallback;
        if (err.status === 0) return 'Cannot reach the API. Is the backend running?';
        if (err.status === 401) return 'Not authorized.';
        if (err.status === 403) return 'Admin role required.';
        const body: any = err.error;
        if (typeof body === 'string') return body;
        if (body?.error) return body.error;
        if (body?.message) return body.message;
        if (body?.Message) return body.Message;
        return `${fallback} (${err.status}).`;
    }
}
