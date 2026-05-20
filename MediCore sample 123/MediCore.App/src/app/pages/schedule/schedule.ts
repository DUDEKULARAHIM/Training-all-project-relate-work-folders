import { Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { ScheduleService } from '../../services/schedule.service';
import { AuthService } from '../../services/auth';
import {
    CreateScheduleResponse,
} from '../../models/appointment.model';
import { UserRole } from '../../models/user.model';

interface SlotOption {
    value: string;
    label: string;
}

interface SlotGroup {
    label: string;
    slots: SlotOption[];
}

@Component({
    selector: 'app-schedule',
    imports: [FormsModule],
    templateUrl: './schedule.html',
    styleUrl: './schedule.css',
})
export class Schedule {
    private scheduleService = inject(ScheduleService);
    private auth = inject(AuthService);

    currentUser = this.auth.currentUser;

    get isDoctor(): boolean { return this.currentUser()?.role === UserRole.Doctor; }

    // Inputs
    date = signal<string>(this.todayIso());

    // Selected slot list (HH:mm strings)
    slots = signal<string[]>([]);

    submitting = signal(false);
    error = signal<string | null>(null);
    result = signal<CreateScheduleResponse | null>(null);

    readonly sortedSlots = computed(() => [...this.slots()].sort());

    readonly slotGroups: SlotGroup[] = [
        { label: 'Morning',   slots: this.buildSlots(7, 12) },
        { label: 'Afternoon', slots: this.buildSlots(12, 17) },
        { label: 'Evening',   slots: this.buildSlots(17, 21, true) },
    ];

    isSelected(value: string): boolean {
        return this.slots().includes(value);
    }

    toggleSlot(value: string): void {
        this.error.set(null);
        if (this.isSelected(value)) {
            this.slots.update(arr => arr.filter(s => s !== value));
        } else {
            this.slots.update(arr => [...arr, value].sort());
        }
    }

    submit(): void {
        const dateValue = this.date();
        const slots = this.sortedSlots();
        if (!dateValue) {
            this.error.set('Pick a date.');
            return;
        }
        if (slots.length === 0) {
            this.error.set('Pick at least one time slot before saving.');
            return;
        }
        this.error.set(null);
        this.result.set(null);
        this.submitting.set(true);

        this.scheduleService.create({
            date: dateValue,
            timeSlots: slots.map(s => `${s}:00`),
        }).subscribe({
            next: res => {
                this.result.set(res);
                this.submitting.set(false);
                const createdTimes = new Set((res.slots ?? []).map(s => s.timeSlot.slice(0, 5)));
                this.slots.update(arr => arr.filter(s => !createdTimes.has(s)));
            },
            error: (err: HttpErrorResponse) => {
                this.error.set(this.extract(err, 'Failed to save schedule'));
                this.submitting.set(false);
            }
        });
    }

    private buildSlots(startHour: number, endHourExclusive: number, includeLast: boolean = false): SlotOption[] {
        const out: SlotOption[] = [];
        for (let h = startHour; h < endHourExclusive; h++) {
            out.push(this.makeSlot(h, 0));
            out.push(this.makeSlot(h, 30));
        }
        if (includeLast) {
            out.push(this.makeSlot(endHourExclusive, 0));
        }
        return out;
    }

    private makeSlot(hour24: number, minute: number): SlotOption {
        const hh = hour24.toString().padStart(2, '0');
        const mm = minute.toString().padStart(2, '0');
        const value = `${hh}:${mm}`;
        const period = hour24 >= 12 ? 'PM' : 'AM';
        const h12 = ((hour24 + 11) % 12) + 1;
        const label = `${h12}:${mm} ${period}`;
        return { value, label };
    }

    private todayIso(): string {
        const d = new Date();
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    }

    private extract(err: HttpErrorResponse, fallback: string): string {
        if (!err) return fallback;
        if (err.status === 0) return 'Cannot reach the API.';
        if (err.status === 401) return 'Not authorized.';
        if (err.status === 403) return 'Only Doctors can create schedules.';
        const body: any = err.error;
        if (typeof body === 'string') return body;
        if (body?.error) return body.error;
        if (body?.message) return body.message;
        return `${fallback} (${err.status}).`;
    }
}
