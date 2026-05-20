import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { PatientService } from '../../services/patient.service';
import {
    GenderOption,
    PatientDetails,
    PatientRequest,
} from '../../models/patient.model';

@Component({
    selector: 'app-patients',
    imports: [FormsModule],
    templateUrl: './patients.html',
    styleUrl: './patients.css',
})
export class Patients {
    private patientService = inject(PatientService);

    readonly genders = Object.values(GenderOption);

    patients = signal<PatientDetails[]>([]);
    loading = signal(false);
    error = signal<string | null>(null);
    info = signal<string | null>(null);

    showForm = signal(false);
    form = signal<PatientRequest>({
        userID: 0,
        name: '',
        dob: '',
        gender: GenderOption.Male,
        address: '',
        insuranceID: undefined,
    });
    submitting = signal(false);

    ngOnInit(): void {
        this.fetch();
    }

    fetch(): void {
        this.resetMessages();
        this.loading.set(true);
        this.patientService.getAll().subscribe({
            next: list => { this.patients.set(list ?? []); this.loading.set(false); },
            error: (err: HttpErrorResponse) => {
                this.patients.set([]);
                this.error.set(this.extract(err, 'Failed to load patients'));
                this.loading.set(false);
            }
        });
    }

    toggleForm(): void {
        this.showForm.update(v => !v);
    }

    setField<K extends keyof PatientRequest>(key: K, value: PatientRequest[K]): void {
        this.form.update(f => ({ ...f, [key]: value }));
    }

    submit(): void {
        const payload = this.form();
        if (!payload.userID || !payload.name || !payload.dob || !payload.address) {
            this.error.set('User ID, name, DOB and address are required.');
            return;
        }
        this.resetMessages();
        this.submitting.set(true);
        this.patientService.register({
            ...payload,
            insuranceID: payload.insuranceID || undefined,
        }).subscribe({
            next: res => {
                this.info.set(`${res.message} (PatientID #${res.patientId})`);
                this.submitting.set(false);
                this.showForm.set(false);
                this.form.set({ userID: 0, name: '', dob: '', gender: GenderOption.Male, address: '', insuranceID: undefined });
                this.fetch();
            },
            error: (err: HttpErrorResponse) => {
                this.error.set(this.extract(err, 'Registration failed'));
                this.submitting.set(false);
            }
        });
    }

    private resetMessages(): void { this.error.set(null); this.info.set(null); }

    private extract(err: HttpErrorResponse, fallback: string): string {
        if (!err) return fallback;
        if (err.status === 0) return 'Cannot reach the API. Is the backend running?';
        if (err.status === 401) return 'Not authorized. Please sign in.';
        if (err.status === 403) return 'Your role is not allowed here.';
        const body: any = err.error;
        if (typeof body === 'string') return body;
        if (body?.error) return body.error;
        if (body?.message) return body.message;
        return `${fallback} (${err.status}).`;
    }
}
