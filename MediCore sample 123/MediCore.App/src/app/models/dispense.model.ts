export interface DispenseRequest {
    prescriptionID: number;
}

export interface DispenseResponse {
    success: boolean;
    message: string;
    warnings: string[];
}
