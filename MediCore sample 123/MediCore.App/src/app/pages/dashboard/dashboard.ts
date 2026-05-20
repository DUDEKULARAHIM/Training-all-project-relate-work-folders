import { Component, inject, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AuthService } from '../../services/auth';
import { UserService } from '../../services/user.service';
import { PatientService } from '../../services/patient.service';
import { PharmacyService } from '../../services/pharmacy.service';
import { AppointmentService } from '../../services/appointment.service';
import { UserResponse, UserRole } from '../../models/user.model';
import { PatientDetails } from '../../models/patient.model';
import { AvailableDoctor } from '../../models/appointment.model';

interface RoleCount {
    role: string;
    count: number;
}

interface DoctorCard {
    doctorID: number;
    name: string;
    email: string;
    phone?: string | null;
    initials: string;
}

@Component({
    selector: 'app-dashboard',
    imports: [RouterLink],
    templateUrl: './dashboard.html',
    styleUrl: './dashboard.css',
})
export class Dashboard {
    private auth = inject(AuthService);
    private userService = inject(UserService);
    private patientService = inject(PatientService);
    private pharmacyService = inject(PharmacyService);
    private appointmentService = inject(AppointmentService);

    currentUser = this.auth.currentUser;

    get isAdmin(): boolean { return this.currentUser()?.role === UserRole.Admin; }
    get isPatient(): boolean { return this.currentUser()?.role === UserRole.Patient; }

    loading = signal(false);
    error = signal<string | null>(null);

    totalUsers = signal(0);
    activeUsers = signal(0);
    inactiveUsers = signal(0);
    roleCounts = signal<RoleCount[]>([]);
    totalPatients = signal(0);
    pharmacyQueueCount = signal(0);

    upcomingAppts = signal(0);
    pendingBills = signal(0);
    resultsReady = signal(0);
    totalPaid = signal(0);
    doctors = signal<DoctorCard[]>([]);

    displayName = computed(() => {
        const u = this.currentUser();
        if (!u?.email) return 'there';
        const local = u.email.split('@')[0];
        return local
            .replace(/[._-]+/g, ' ')
            .split(' ')
            .filter(Boolean)
            .map(p => p.charAt(0).toUpperCase() + p.slice(1))
            .join(' ');
    });

    today = computed(() => {
        const d = new Date();
        return d.toLocaleDateString(undefined, {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            year: 'numeric',
        });
    });

    ngOnInit(): void {
        if (this.isAdmin) this.loadAdminStats();
        else if (this.isPatient) this.loadPatientData();
    }

    refresh(): void {
        if (this.isAdmin) this.loadAdminStats();
        else if (this.isPatient) this.loadPatientData();
    }

    private loadAdminStats(): void {
        this.loading.set(true);
        this.error.set(null);

        forkJoin({
            users: this.userService.getAll().pipe(catchError(() => of([] as UserResponse[]))),
            patients: this.patientService.getAll().pipe(catchError(() => of([] as PatientDetails[]))),
            pharmacy: this.pharmacyService.getQueue(1, 1).pipe(
                catchError(() => of({ pageNumber: 1, pageSize: 1, totalCount: 0, data: [] }))
            ),
        }).subscribe({
            next: ({ users, patients, pharmacy }) => {
                this.totalUsers.set(users.length);
                this.activeUsers.set(users.filter(u => u.status).length);
                this.inactiveUsers.set(users.filter(u => !u.status).length);

                const counts = new Map<string, number>();
                for (const u of users) {
                    counts.set(u.roleName, (counts.get(u.roleName) ?? 0) + 1);
                }
                this.roleCounts.set(
                    Array.from(counts.entries())
                        .map(([role, count]) => ({ role, count }))
                        .sort((a, b) => b.count - a.count)
                );

                this.totalPatients.set(patients.length);
                this.pharmacyQueueCount.set(pharmacy.totalCount ?? 0);

                this.loading.set(false);
            },
            error: (err: HttpErrorResponse) => {
                this.loading.set(false);
                this.error.set(this.extract(err, 'Failed to load dashboard stats'));
            }
        });
    }

    private loadPatientData(): void {
        this.loading.set(true);
        this.error.set(null);

        this.appointmentService.getAvailableDoctors().subscribe({
            next: (list: AvailableDoctor[]) => {
                this.doctors.set(
                    list.map(d => ({
                        doctorID: d.doctorID,
                        name: d.name,
                        email: d.email,
                        phone: d.phone,
                        initials: this.initialsFrom(d.name),
                    }))
                );
                this.loading.set(false);
            },
            error: (err: HttpErrorResponse) => {
                this.doctors.set([]);
                this.loading.set(false);
                this.error.set(this.extract(err, 'Failed to load doctors'));
            }
        });
    }

    private initialsFrom(name: string): string {
        if (!name) return 'DR';
        const parts = name.replace(/[._-]/g, ' ').trim().split(/\s+/);
        if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
        return name.substring(0, 2).toUpperCase();
    }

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
