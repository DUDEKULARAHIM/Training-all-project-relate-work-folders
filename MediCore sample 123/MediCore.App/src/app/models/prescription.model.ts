export interface PrescriptionItem {
    medicine: string;
    dosage: string;
    frequency: string;
    duration: string;
}

export interface PrescriptionRequest {
    emrID: number;
    doctorID: number;
    prescriptionItems: PrescriptionItem[];
}

export interface PrescriptionResponse {
    prescriptionID: number;
    doctorID: number;
    doctorName: string;
    totalPrescriptionItems: number;
    prescriptionItems?: PrescriptionItem[] | null;
}

export interface QueuedPrescription {
    prescriptionID: number;
    doctorID: number;
    doctorName: string;
    date: string;
    medicines: PrescriptionMedicine[];
}

export interface PrescriptionMedicine {
    medicine: string;
    medicineName: string;
    dosage: string;
    frequency: string;
    duration: string;
}

export interface PaginationResponse<T> {
    pageNumber: number;
    pageSize: number;
    totalCount: number;
    data: T[];
}
