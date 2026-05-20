export enum GenderOption {
    Male = 'Male',
    Female = 'Female',
    Other = 'Other',
}

export interface PatientRequest {
    userID: number;
    name: string;
    dob: string;
    gender: GenderOption;
    address: string;
    insuranceID?: number;
}

export interface PatientDetails {
    patientID: number;
    name: string;
    email: string;
    phone: string;
    dob: string;
    gender: GenderOption;
    address: string;
    insuranceID?: number | null;
    insuranceAmount?: number | null;
}
