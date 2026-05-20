import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { PharmacyService } from '../../services/pharmacy.service';
import { DispenseService } from '../../services/dispense.service';
import { QueuedPrescription } from '../../models/prescription.model';

@Component({
    selector: 'app-pharmacy',
    imports: [FormsModule, DatePipe],
    templateUrl: './pharmacy.html',
    styleUrl: './pharmacy.css',
})
export class Pharmacy {
    private pharmacyService = inject(PharmacyService);
    private dispenseService = inject(DispenseService);

    pageNumber = signal(1);
    pageSize = signal(10);
    doctorId = signal<number | null>(null);

    queue = signal<QueuedPrescription[]>([]);
    totalCount = signal(0);
    loading = signal(false);

    dispensingId = signal<number | null>(null);
    warnings = signal<string[]>([]);

    error = signal<string | null>(null);
    info = signal<string | null>(null);

    ngOnInit(): void { this.fetch(); }

    fetch(): void {
        this.reset();
        this.loading.set(true);
        this.pharmacyService.getQueue(
            this.pageNumber(),
            this.pageSize(),
            this.doctorId() ?? undefined
        ).subscribe({
            next: res => {
                this.queue.set(res?.data ?? []);
                this.totalCount.set(res?.totalCount ?? 0);
                this.loading.set(false);
            },
            error: (err: HttpErrorResponse) => {
                this.queue.set([]);
                this.totalCount.set(0);
                this.error.set(this.extract(err, 'Failed to load queue'));
                this.loading.set(false);
            }
        });
    }

    dispense(p: QueuedPrescription): void {
        if (!confirm(`Dispense prescription #${p.prescriptionID}?`)) return;
        this.reset();
        this.dispensingId.set(p.prescriptionID);
        this.dispenseService.dispense({ prescriptionID: p.prescriptionID }).subscribe({
            next: res => {
                this.dispensingId.set(null);
                if (res.success) {
                    this.info.set(res.message ?? 'Dispensed.');
                } else {
                    this.error.set(res.message ?? 'Dispense failed.');
                }
                this.warnings.set(res.warnings ?? []);
                this.fetch();
            },
            error: (err: HttpErrorResponse) => {
                this.dispensingId.set(null);
                this.error.set(this.extract(err, 'Dispense failed'));
            }
        });
    }

    nextPage(): void {
        if (this.pageNumber() * this.pageSize() >= this.totalCount()) return;
        this.pageNumber.update(p => p + 1);
        this.fetch();
    }

    prevPage(): void {
        if (this.pageNumber() <= 1) return;
        this.pageNumber.update(p => p - 1);
        this.fetch();
    }

    get totalPages(): number {
        const size = this.pageSize();
        return size > 0 ? Math.max(1, Math.ceil(this.totalCount() / size)) : 1;
    }

    private reset(): void { this.error.set(null); this.info.set(null); this.warnings.set([]); }

    private extract(err: HttpErrorResponse, fallback: string): string {
        if (!err) return fallback;
        if (err.status === 0) return 'Cannot reach the API.';
        if (err.status === 401) return 'Not authorized.';
        if (err.status === 403) return 'Pharmacist or Admin role required.';
        const body: any = err.error;
        if (typeof body === 'string') return body;
        if (body?.error) return body.error;
        if (body?.message) return body.message;
        return `${fallback} (${err.status}).`;
    }
}
