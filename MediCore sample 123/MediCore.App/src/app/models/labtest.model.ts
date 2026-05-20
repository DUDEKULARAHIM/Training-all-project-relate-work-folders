export interface LabTestRequest {
    patientID: number;
    technicianID: number;
    type: string;
    date: string;
    status: boolean;
}

export interface LabTestResponse {
    labTestID: number;
    patientID: number;
    doctorID: number;
    type: string;
    date: string;
    technicianID?: number | null;
    status: boolean;
}

export interface LabTestCreated {
    labTestID: number;
    message: string;
}

export interface PatientLabReport {
    labReportID: number;
    fileURI: string;
    date: string;
    status: boolean;
}

export interface PatientLabTest {
    labTestID: number;
    type: string;
    date: string;
    status: boolean;
    doctorID: number;
    doctorName: string;
    technicianID?: number | null;
    technicianName?: string | null;
    report?: PatientLabReport | null;
}
