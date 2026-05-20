export interface EmrRequest {
    patientID: number;
    doctorID: number;
    diagnosis: string;
    treatmentPlan: string;
}

export interface EmrPrescription {
    prescriptionID: number;
    doctorID: number;
    emrid?: number;
}

export interface EmrResponse {
    emrId: number;
    date: string;
    diagnosis: string;
    treatmentPlan: string;
    prescriptions?: EmrPrescription[] | null;
}

export interface PatientPrescriptionItem {
    prescriptionItemID: number;
    medicine: string;
    dosage: string;
    frequency: string;
    duration: string;
}

export interface PatientPrescription {
    prescriptionID: number;
    date: string;
    doctorID: number;
    doctorName: string;
    status: boolean;
    items: PatientPrescriptionItem[];
}

export interface PatientEmr {
    emrId: number;
    date: string;
    diagnosis: string;
    treatmentPlan: string;
    doctorID: number;
    doctorName: string;
    prescriptions: PatientPrescription[];
}
