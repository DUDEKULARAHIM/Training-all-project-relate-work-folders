export enum UserRole {
    Admin = 'Admin',
    Patient = 'Patient',
    Doctor = 'Doctor',
    Nurse = 'Nurse',
    Pharmacist = 'Pharmacist',
    Lab_Technician = 'Lab_Technician',
    Finance_Officer = 'Finance_Officer',
}

export interface UserLogin {
    email: string;
    password: string;
}

export interface UserRegister {
    name: string;
    email: string;
    password: string;
    roleName: UserRole;
    phone?: string;
}

export interface TokenResponse {
    accessToken: string;
    refreshToken: string;
}

export interface CurrentUser {
    userId: number;
    email: string;
    role: UserRole;
}

export interface UserResponse {
    userID: number;
    userName: string;
    email: string;
    roleName: string;
    phone: string;
    status: boolean;
}

export interface UpdateUser {
    userName: string;
    roleName: UserRole;
    email: string;
    phone?: string;
    status?: boolean;
}

export interface ForgotPassword {
    email: string;
    newPassword: string;
    confirmPassword: string;
}
