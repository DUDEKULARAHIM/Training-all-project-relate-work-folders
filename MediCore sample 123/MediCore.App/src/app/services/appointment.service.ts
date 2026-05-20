import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
    Appointment,
    AppointmentRequest,
    AvailableDoctor,
    CancelAppointmentResponse,
    MyAppointment,
    RescheduleRequest,
    ScheduleSlot,
} from '../models/appointment.model';

@Injectable({ providedIn: 'root' })
export class AppointmentService {
    private http = inject(HttpClient);
    private readonly base = `${environment.apiUrl}v1/Appointment`;

    getFreeSlots(doctorId: number, date: string): Observable<ScheduleSlot[]> {
        const params = new HttpParams()
            .set('doctorId', doctorId)
            .set('date', date);
        return this.http.get<ScheduleSlot[]>(`${this.base}/Schedules`, { params });
    }

    getMyAppointmentsByPatientId(patientId: number): Observable<MyAppointment[]> {
        return this.http.get<MyAppointment[]>(`${this.base}/patient/${patientId}`);
    }

    getAvailableDoctors(): Observable<AvailableDoctor[]> {
        return this.http.get<AvailableDoctor[]>(`${this.base}/doctors`);
    }

    bookAppointment(request: AppointmentRequest): Observable<Appointment> {
        return this.http.post<Appointment>(`${this.base}/Create`, request);
    }

    cancelAppointment(appointmentId: number): Observable<CancelAppointmentResponse> {
        return this.http.put<CancelAppointmentResponse>(
            `${this.base}/cancel/${appointmentId}`,
            {}
        );
    }

    rescheduleAppointment(
        appointmentId: number,
        request: RescheduleRequest
    ): Observable<{ status: boolean; message: string }> {
        return this.http.put<{ status: boolean; message: string }>(
            `${this.base}/${appointmentId}/reschedule`,
            request
        );
    }

    newIdempotencyKey(): string {
        const cryptoObj = (globalThis as any).crypto;
        if (cryptoObj?.randomUUID) return cryptoObj.randomUUID();
        return `apt-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    }
}
