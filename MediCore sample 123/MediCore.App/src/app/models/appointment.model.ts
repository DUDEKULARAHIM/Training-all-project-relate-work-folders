export type AppointmentStatus = 'Scheduled' | 'Ongoing' | 'Completed' | 'Cancelled';

export interface ScheduleSlot {
    scheduleID: number;
    doctorId: number;
    doctorName: string;
    date: string;
    timeSlot: string;
    availability: boolean;
}

export interface Appointment {
    appointmentID: number;
    patientID: number;
    doctorID: number;
    date: string;
    time: string;
    idempotencyKey: string;
    status: AppointmentStatus;
}

export interface AppointmentRequest {
    doctorID: number;
    date: string;
    time: string;
    idempotencyKey: string;
}

export interface RescheduleRequest {
    newDate: string;
    newTime: string;
}

export interface CancelAppointmentResponse {
    appointmentId: number;
    message?: string;
}

export interface CreateScheduleRequest {
    date: string;
    timeSlots: string[];
}

export interface CreateScheduleResponse {
    created: number;
    skipped: number;
    slots: ScheduleSlot[];
}

export interface MyAppointment {
    appointmentID: number;
    doctorID: number;
    doctorName: string;
    speciality?: string | null;
    date: string;
    time: string;
    status: AppointmentStatus;
}

export interface AvailableDoctor {
    doctorID: number;
    name: string;
    email: string;
    phone?: string | null;
    speciality?: string | null;
}
