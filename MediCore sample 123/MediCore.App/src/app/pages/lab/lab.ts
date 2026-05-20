import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { LabTestService } from '../../services/labtest.service';
import { AuthService } from '../../services/auth';
import { LabTestRequest, LabTestResponse } from '../../models/labtest.model';
import { UserRole } from '../../models/user.model';

@Component({
    selector: 'app-lab',
    imports: [FormsModule, DatePipe],
    templateUrl: './lab.html',
    styleUrl: './lab.css',
})
export class Lab {
    private labService = inject(LabTestService);
    private auth = inject(AuthService);

    currentUser = this.auth.currentUser;

    get isDoctor(): boolean { return this.currentUser()?.role === UserRole.Doctor; }
    get isTechnician(): boolean { return this.currentUser()?.role === UserRole.Lab_Technician; }

    // Doctor: create form
    form = signal<LabTestRequest>({
        patientID: 0,
        technicianID: 0,
        type: '',
        date: this.todayIso(),
        status: false,
    });
    submitting = signal(false);
    createdId = signal<number | null>(null);

    // Technician: status list
    statusList = signal<LabTestResponse[]>([]);
    loading = signal(false);

    error = signal<string | null>(null);
    info = signal<string | null>(null);

    ngOnInit(): void {
        if (this.isTechnician) this.fetchStatus();
    }

    setField<K extends keyof LabTestRequest>(key: K, value: LabTestRequest[K]): void {
        this.form.update(f => ({ ...f, [key]: value }));
    }

    submit(): void {
        const payload = this.form();
        if (!payload.patientID || !payload.technicianID || !payload.type || !payload.date) {
            this.error.set('Patient ID, Technician ID, Type and Date are required.');
            return;
        }
        this.reset();
        this.submitting.set(true);
        this.labService.create({
            ...payload,
            date: new Date(payload.date).toISOString(),
        }).subscribe({
            next: res => {
                this.createdId.set(res.labTestID);
                this.info.set(res.message ?? `Lab test #${res.labTestID} created.`);
                this.submitting.set(false);
                this.form.update(f => ({ ...f, type: '' }));
            },
            error: (err: HttpErrorResponse) => {
                this.error.set(this.extract(err, 'Failed to create lab test'));
                this.submitting.set(false);
            }
        });
    }

    fetchStatus(): void {
        this.reset();
        this.loading.set(true);
        this.labService.getStatusList().subscribe({
            next: list => { this.statusList.set(list ?? []); this.loading.set(false); },
            error: (err: HttpErrorResponse) => {
                this.statusList.set([]);
                this.error.set(this.extract(err, 'Failed to load lab tests'));
                this.loading.set(false);
            }
        });
    }

    private reset(): void { this.error.set(null); this.info.set(null); }

    private todayIso(): string {
        return new Date().toISOString().slice(0, 10);
    }

    private extract(err: HttpErrorResponse, fallback: string): string {
        if (!err) return fallback;
        if (err.status === 0) return 'Cannot reach the API.';
        if (err.status === 401) return 'Not authorized.';
        if (err.status === 403) return 'Your role cannot access this resource.';
        const body: any = err.error;
        if (typeof body === 'string') return body;
        if (body?.error) return body.error;
        if (body?.Message) return body.Message;
        if (body?.message) return body.message;
        return `${fallback} (${err.status}).`;
    }
}
