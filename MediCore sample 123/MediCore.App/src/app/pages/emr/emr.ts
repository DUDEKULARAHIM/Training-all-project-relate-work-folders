import { Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { EmrService } from '../../services/emr.service';
import { LabTestService } from '../../services/labtest.service';
import { AuthService } from '../../services/auth';
import { EmrRequest, EmrResponse, PatientEmr } from '../../models/emr.model';
import { PatientLabTest } from '../../models/labtest.model';
import { UserRole } from '../../models/user.model';

@Component({
    selector: 'app-emr',
    imports: [FormsModule, DatePipe],
    templateUrl: './emr.html',
    styleUrl: './emr.css',
})
export class Emr {
    private emrService = inject(EmrService);
    private labTestService = inject(LabTestService);
    private auth = inject(AuthService);

    currentUser = this.auth.currentUser;

    get isDoctor(): boolean {
        return this.currentUser()?.role === UserRole.Doctor || this.currentUser()?.role === UserRole.Admin;
    }
    get isPatient(): boolean {
        return this.currentUser()?.role === UserRole.Patient;
    }

    // Shared messaging
    loading = signal(false);
    error = signal<string | null>(null);
    info = signal<string | null>(null);

    // Doctor/Admin search
    patientId = signal<number | null>(null);
    records = signal<EmrResponse[]>([]);

    // Doctor create form
    showForm = signal(false);
    form = signal<EmrRequest>({ patientID: 0, doctorID: 0, diagnosis: '', treatmentPlan: '' });
    submitting = signal(false);

    // Patient view
    myEmrs = signal<PatientEmr[]>([]);
    myLabs = signal<PatientLabTest[]>([]);
    loadingLabs = signal(false);
    selectedEmrId = signal<number | null>(null);
    selectedLabId = signal<number | null>(null);

    readonly selectedEmr = computed(() => {
        const id = this.selectedEmrId();
        if (id == null) return null;
        return this.myEmrs().find(e => e.emrId === id) ?? null;
    });

    readonly selectedLab = computed(() => {
        const id = this.selectedLabId();
        if (id == null) return null;
        return this.myLabs().find(l => l.labTestID === id) ?? null;
    });

    ngOnInit(): void {
        const u = this.currentUser();
        if (u?.role === UserRole.Doctor) {
            this.form.update(f => ({ ...f, doctorID: u.userId }));
        }
        if (this.isPatient) this.loadPatientData();
    }

    loadPatientData(): void {
        const user = this.currentUser();
        if (!user) {
            this.loading.set(false);
            this.loadingLabs.set(false);
            return;
        }

        this.loading.set(true);
        this.loadingLabs.set(true);
        this.error.set(null);

        this.emrService.getMyEmrsByPatientId(user.userId).subscribe({
            next: list => {
                this.myEmrs.set(list ?? []);
                this.loading.set(false);
            },
            error: (err: HttpErrorResponse) => {
                this.myEmrs.set([]);
                this.loading.set(false);
                this.error.set(this.extract(err, 'Failed to load medical records'));
            }
        });

        this.labTestService.getMyLabTests().subscribe({
            next: list => {
                this.myLabs.set(list ?? []);
                this.loadingLabs.set(false);
            },
            error: () => {
                this.myLabs.set([]);
                this.loadingLabs.set(false);
            }
        });
    }

    openEmr(id: number): void {
        this.selectedEmrId.set(id);
        this.selectedLabId.set(null);
    }

    openLab(id: number): void {
        this.selectedLabId.set(id);
        this.selectedEmrId.set(null);
    }

    closeDetail(): void {
        this.selectedEmrId.set(null);
        this.selectedLabId.set(null);
    }

    fetch(): void {
        const pid = this.patientId();
        if (!pid) {
            this.error.set('Enter a patient ID.');
            return;
        }
        this.reset();
        this.loading.set(true);
        this.emrService.getByPatient(pid).subscribe({
            next: list => { this.records.set(list ?? []); this.loading.set(false); },
            error: (err: HttpErrorResponse) => {
                this.records.set([]);
                this.error.set(this.extract(err, 'Failed to load EMRs'));
                this.loading.set(false);
            }
        });
    }

    toggleForm(): void { this.showForm.update(v => !v); }

    setField<K extends keyof EmrRequest>(key: K, value: EmrRequest[K]): void {
        this.form.update(f => ({ ...f, [key]: value }));
    }

    submit(): void {
        const payload = this.form();
        if (!payload.patientID || !payload.doctorID || !payload.diagnosis || !payload.treatmentPlan) {
            this.error.set('All fields are required.');
            return;
        }
        this.reset();
        this.submitting.set(true);
        this.emrService.create(payload).subscribe({
            next: res => {
                this.info.set(`EMR #${res.emrId} created.`);
                this.submitting.set(false);
                this.showForm.set(false);
                this.form.update(f => ({ ...f, diagnosis: '', treatmentPlan: '' }));
                if (this.patientId() === payload.patientID) this.fetch();
            },
            error: (err: HttpErrorResponse) => {
                this.error.set(this.extract(err, 'Failed to create EMR'));
                this.submitting.set(false);
            }
        });
    }

    private reset(): void { this.error.set(null); this.info.set(null); }

    private extract(err: HttpErrorResponse, fallback: string): string {
        if (!err) return fallback;
        if (err.status === 0) return 'Cannot reach the API.';
        if (err.status === 401) return 'Not authorized.';
        if (err.status === 403) return 'Your role cannot access EMRs.';
        const body: any = err.error;
        if (typeof body === 'string') return body;
        if (body?.error) return body.error;
        if (body?.message) return body.message;
        return `${fallback} (${err.status}).`;
    }
}
