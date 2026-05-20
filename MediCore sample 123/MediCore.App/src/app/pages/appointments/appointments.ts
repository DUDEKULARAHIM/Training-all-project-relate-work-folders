import { Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { AppointmentService } from '../../services/appointment.service';
import { AuthService } from '../../services/auth';
import {
    Appointment,
    AppointmentStatus,
    AvailableDoctor,
    MyAppointment,
    ScheduleSlot,
} from '../../models/appointment.model';
import { UserRole } from '../../models/user.model';

type StatusFilter = 'All' | 'Pending' | 'Completed' | 'Cancelled';

interface DoctorOption {
    doctorID: number;
    name: string;
    email: string;
    phone?: string | null;
    initials: string;
}

@Component({
    selector: 'app-appointments',
    imports: [FormsModule],
    templateUrl: './appointments.html',
    styleUrl: './appointments.css',
})
export class Appointments {
    private appointmentService = inject(AppointmentService);
    private auth = inject(AuthService);

    currentUser = this.auth.currentUser;
    get isPatient(): boolean { return this.currentUser()?.role === UserRole.Patient; }

    doctorId = signal<number | null>(null);
    date = signal<string>(this.todayIso());

    loading = signal(false);
    error = signal<string | null>(null);
    info = signal<string | null>(null);

    slots = signal<ScheduleSlot[]>([]);
    selectedSlot = signal<ScheduleSlot | null>(null);

    booked = signal<Appointment | null>(null);
    booking = signal(false);

    cancelling = signal<number | null>(null);

    rescheduleDate = signal<string>('');
    rescheduleTime = signal<string>('');
    rescheduling = signal(false);

    myAppointments = signal<MyAppointment[]>([]);
    loadingMine = signal(false);
    statusFilter = signal<StatusFilter>('All');

    // Booking modal state
    showBookingModal = signal(false);
    doctorDropdownOpen = signal(false);
    doctorSearch = signal('');
    doctors = signal<DoctorOption[]>([]);
    loadingDoctors = signal(false);
    notes = signal('');

    readonly availableSlots = computed(() =>
        this.slots().filter(s => s.availability)
    );

    readonly filteredAppointments = computed(() => {
        const filter = this.statusFilter();
        const list = this.myAppointments();
        if (filter === 'All') return list;
        if (filter === 'Pending') {
            return list.filter(a => a.status === 'Scheduled' || a.status === 'Ongoing');
        }
        return list.filter(a => a.status === filter);
    });

    readonly counts = computed(() => {
        const list = this.myAppointments();
        return {
            all: list.length,
            pending: list.filter(a => a.status === 'Scheduled' || a.status === 'Ongoing').length,
            completed: list.filter(a => a.status === 'Completed').length,
            cancelled: list.filter(a => a.status === 'Cancelled').length,
        };
    });

    readonly filteredDoctors = computed(() => {
        const q = this.doctorSearch().trim().toLowerCase();
        const list = this.doctors();
        if (!q) return list;
        return list.filter(d =>
            d.name.toLowerCase().includes(q) ||
            d.email.toLowerCase().includes(q)
        );
    });

    readonly selectedDoctor = computed(() => {
        const id = this.doctorId();
        if (id == null) return null;
        return this.doctors().find(d => d.doctorID === id) ?? null;
    });

    readonly canConfirm = computed(() =>
        this.doctorId() != null && !!this.date() && !!this.selectedSlot() && !this.booking()
    );

    ngOnInit(): void {
        if (this.isPatient) this.loadMyAppointments();
    }

    setFilter(filter: StatusFilter): void {
        this.statusFilter.set(filter);
    }

    openBookingModal(): void {
        this.resetBookingState();
        this.showBookingModal.set(true);
        if (this.doctors().length === 0) this.loadDoctors();
    }

    closeBookingModal(): void {
        this.showBookingModal.set(false);
        this.doctorDropdownOpen.set(false);
    }

    toggleDoctorDropdown(): void {
        this.doctorDropdownOpen.update(v => !v);
    }

    selectDoctor(doc: DoctorOption): void {
        this.doctorId.set(doc.doctorID);
        this.doctorDropdownOpen.set(false);
        this.doctorSearch.set('');
        this.selectedSlot.set(null);
        if (this.date()) this.fetchSlots();
    }

    onDateChange(value: string): void {
        this.date.set(value);
        this.selectedSlot.set(null);
        if (this.doctorId() && value) this.fetchSlots();
    }

    private loadDoctors(): void {
        this.loadingDoctors.set(true);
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
                this.loadingDoctors.set(false);
            },
            error: (err: HttpErrorResponse) => {
                this.doctors.set([]);
                this.loadingDoctors.set(false);
                this.error.set(this.extractError(err, 'Failed to load doctors'));
            }
        });
    }

    private initialsFrom(name: string): string {
        if (!name) return 'DR';
        const parts = name.replace(/[._-]/g, ' ').trim().split(/\s+/);
        if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
        return name.substring(0, 2).toUpperCase();
    }

    private resetBookingState(): void {
        this.doctorId.set(null);
        this.date.set('');
        this.notes.set('');
        this.slots.set([]);
        this.selectedSlot.set(null);
        this.doctorDropdownOpen.set(false);
        this.doctorSearch.set('');
        this.error.set(null);
        this.info.set(null);
    }

    confirmBooking(): void {
        const doctor = this.doctorId();
        const slot = this.selectedSlot();
        if (!doctor || !slot || !slot.date || !slot.timeSlot) {
            this.error.set('Please pick a doctor, date and an available time slot.');
            return;
        }
        this.error.set(null);
        this.booking.set(true);
        this.appointmentService.bookAppointment({
            doctorID: doctor,
            date: slot.date,
            time: this.normalizeTime(slot.timeSlot),
            idempotencyKey: this.appointmentService.newIdempotencyKey()
        }).subscribe({
            next: () => {
                this.booking.set(false);
                this.closeBookingModal();
                this.loadMyAppointments();
            },
            error: (err: HttpErrorResponse) => {
                this.booking.set(false);
                this.error.set(this.extractError(err, 'Failed to book appointment'));
            }
        });
    }

    loadMyAppointments(): void {
        const user = this.currentUser();
        if (!user?.userId) {
            this.myAppointments.set([]);
            return;
        }

        this.loadingMine.set(true);
        this.error.set(null);
        this.appointmentService.getMyAppointmentsByPatientId(user.userId).subscribe({
            next: list => {
                this.myAppointments.set(list ?? []);
                this.loadingMine.set(false);
            },
            error: (err: HttpErrorResponse) => {
                this.myAppointments.set([]);
                this.loadingMine.set(false);
                this.error.set(this.extractError(err, 'Failed to load appointments'));
            }
        });
    }

    statusPillClass(status: AppointmentStatus): string {
        switch (status) {
            case 'Completed': return 'pill pill-success';
            case 'Cancelled': return 'pill pill-danger';
            case 'Ongoing':
            case 'Scheduled':
            default:
                return 'pill pill-warning';
        }
    }

    statusLabel(status: AppointmentStatus): string {
        if (status === 'Scheduled' || status === 'Ongoing') return 'Pending';
        return status;
    }

    canCancel(status: AppointmentStatus): boolean {
        return status === 'Scheduled';
    }

    cancelMine(appointmentId: number): void {
        if (this.cancelling() === appointmentId) return;
        this.cancelling.set(appointmentId);
        this.error.set(null);
        this.appointmentService.cancelAppointment(appointmentId).subscribe({
            next: () => {
                this.cancelling.set(null);
                this.myAppointments.update(list =>
                    list.map(a => a.appointmentID === appointmentId
                        ? { ...a, status: 'Cancelled' as AppointmentStatus }
                        : a)
                );
            },
            error: (err: HttpErrorResponse) => {
                this.cancelling.set(null);
                this.error.set(this.extractError(err, 'Failed to cancel appointment'));
            }
        });
    }

    fetchSlots(): void {
        const doctor = this.doctorId();
        const d = this.date();
        if (!doctor || !d) return;
        this.error.set(null);
        this.loading.set(true);
        this.selectedSlot.set(null);
        this.appointmentService.getFreeSlots(doctor, d).subscribe({
            next: result => {
                this.slots.set(result ?? []);
                this.loading.set(false);
            },
            error: (err: HttpErrorResponse) => {
                this.slots.set([]);
                this.error.set(this.extractError(err, 'Failed to fetch slots'));
                this.loading.set(false);
            }
        });
    }

    selectSlot(slot: ScheduleSlot): void {
        if (!slot.availability) return;
        this.selectedSlot.set(slot);
    }

    book(): void {
        const doctor = this.doctorId();
        const slot = this.selectedSlot();
        if (!doctor || !slot) return;

        this.resetMessages();
        this.booking.set(true);
        this.appointmentService.bookAppointment({
            doctorID: doctor,
            date: slot.date,
            time: this.normalizeTime(slot.timeSlot),
            idempotencyKey: this.appointmentService.newIdempotencyKey()
        }).subscribe({
            next: appt => {
                this.booked.set(appt);
                this.info.set(`Appointment #${appt.appointmentID} booked.`);
                this.rescheduleDate.set(appt.date);
                this.rescheduleTime.set(appt.time);
                this.booking.set(false);
                this.fetchSlots();
                if (this.isPatient) this.loadMyAppointments();
            },
            error: (err: HttpErrorResponse) => {
                this.error.set(this.extractError(err, 'Failed to book appointment'));
                this.booking.set(false);
            }
        });
    }

    cancel(): void {
        const appt = this.booked();
        if (!appt) return;
        this.resetMessages();
        this.cancelling.set(appt.appointmentID);
        this.appointmentService.cancelAppointment(appt.appointmentID).subscribe({
            next: res => {
                this.info.set(res.message ?? 'Appointment cancelled.');
                this.booked.set(null);
                this.selectedSlot.set(null);
                this.cancelling.set(null);
                this.fetchSlots();
                if (this.isPatient) this.loadMyAppointments();
            },
            error: (err: HttpErrorResponse) => {
                this.error.set(this.extractError(err, 'Failed to cancel appointment'));
                this.cancelling.set(null);
            }
        });
    }

    reschedule(): void {
        const appt = this.booked();
        const newDate = this.rescheduleDate();
        const newTime = this.rescheduleTime();
        if (!appt || !newDate || !newTime) {
            this.error.set('Pick a new date and time.');
            return;
        }
        this.resetMessages();
        this.rescheduling.set(true);
        this.appointmentService.rescheduleAppointment(appt.appointmentID, {
            newDate,
            newTime: this.normalizeTime(newTime)
        }).subscribe({
            next: res => {
                this.info.set(res.message ?? 'Reschedule accepted.');
                this.booked.set({ ...appt, date: newDate, time: this.normalizeTime(newTime) });
                this.rescheduling.set(false);
                if (this.isPatient) this.loadMyAppointments();
            },
            error: (err: HttpErrorResponse) => {
                this.error.set(this.extractError(err, 'Failed to reschedule'));
                this.rescheduling.set(false);
            }
        });
    }

    formatTime(t: string): string {
        if (!t) return '';
        const trimmed = t.length > 5 ? t.slice(0, 5) : t;
        const [hStr, mStr] = trimmed.split(':');
        const h = parseInt(hStr, 10);
        if (isNaN(h)) return trimmed;
        const period = h >= 12 ? 'PM' : 'AM';
        const display = h % 12 === 0 ? 12 : h % 12;
        return `${display}:${mStr ?? '00'} ${period}`;
    }

    private normalizeTime(t: string): string {
        if (!t) return t;
        // Strip ISO-time decorations (trailing Z, milliseconds) — .NET TimeOnly
        // expects strict "HH:mm:ss".
        const cleaned = t.replace(/Z$/i, '').split('.')[0];
        return cleaned.length === 5 ? `${cleaned}:00` : cleaned;
    }

    private todayIso(): string {
        const d = new Date();
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    }

    private resetMessages(): void {
        this.error.set(null);
        this.info.set(null);
    }

    private extractError(err: HttpErrorResponse, fallback: string): string {
        if (!err) return fallback;
        if (err.status === 0) return 'Cannot reach the API. Is the backend running at http://localhost:5120?';
        if (err.status === 401) return 'Not authorized. Please log in and ensure a JWT is stored.';
        if (err.status === 403) return 'Access denied for your role.';
        const body: any = err.error;
        if (typeof body === 'string') return body;
        if (body?.error) return body.error;
        if (body?.message) return body.message;
        return `${fallback} (${err.status}).`;
    }
}
