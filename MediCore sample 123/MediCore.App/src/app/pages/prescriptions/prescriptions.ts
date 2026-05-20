import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { PrescriptionService } from '../../services/prescription.service';
import { AuthService } from '../../services/auth';
import {
    PrescriptionItem,
    PrescriptionResponse,
} from '../../models/prescription.model';

@Component({
    selector: 'app-prescriptions',
    imports: [FormsModule],
    templateUrl: './prescriptions.html',
    styleUrl: './prescriptions.css',
})
export class Prescriptions {
    private prescriptionService = inject(PrescriptionService);
    private auth = inject(AuthService);

    emrID = signal<number | null>(null);
    doctorID = signal<number | null>(null);
    items = signal<PrescriptionItem[]>([this.emptyItem()]);

    submitting = signal(false);
    error = signal<string | null>(null);
    result = signal<PrescriptionResponse | null>(null);

    ngOnInit(): void {
        const u = this.auth.currentUser();
        if (u) this.doctorID.set(u.userId);
    }

    addItem(): void {
        this.items.update(arr => [...arr, this.emptyItem()]);
    }

    removeItem(i: number): void {
        this.items.update(arr => arr.filter((_, idx) => idx !== i));
    }

    setItem(i: number, key: keyof PrescriptionItem, value: string): void {
        this.items.update(arr => {
            const next = [...arr];
            next[i] = { ...next[i], [key]: value };
            return next;
        });
    }

    submit(): void {
        const emrID = this.emrID();
        const doctorID = this.doctorID();
        const items = this.items();
        if (!emrID || !doctorID) {
            this.error.set('EMR ID and Doctor ID are required.');
            return;
        }
        if (items.length === 0 || items.some(it => !it.medicine || !it.dosage || !it.frequency || !it.duration)) {
            this.error.set('Each prescription item needs medicine, dosage, frequency and duration.');
            return;
        }
        this.error.set(null);
        this.result.set(null);
        this.submitting.set(true);
        this.prescriptionService.create({
            emrID, doctorID, prescriptionItems: items
        }).subscribe({
            next: res => {
                this.result.set(res);
                this.submitting.set(false);
                this.items.set([this.emptyItem()]);
            },
            error: (err: HttpErrorResponse) => {
                this.error.set(this.extract(err, 'Failed to create prescription'));
                this.submitting.set(false);
            }
        });
    }

    private emptyItem(): PrescriptionItem {
        return { medicine: '', dosage: '', frequency: '', duration: '' };
    }

    private extract(err: HttpErrorResponse, fallback: string): string {
        if (!err) return fallback;
        if (err.status === 0) return 'Cannot reach the API.';
        if (err.status === 401) return 'Not authorized.';
        if (err.status === 403) return 'Only Doctors can create prescriptions.';
        const body: any = err.error;
        if (typeof body === 'string') return body;
        if (body?.error) return body.error;
        if (body?.message) return body.message;
        if (body?.Message) return body.Message;
        return `${fallback} (${err.status}).`;
    }
}
