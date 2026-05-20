namespace MediCore.Api.DTOs.EmrDtos;

public class PatientPrescriptionItemDto
{
    public int PrescriptionItemID { get; set; }
    public string Medicine { get; set; } = string.Empty;
    public string Dosage { get; set; } = string.Empty;
    public string Frequency { get; set; } = string.Empty;
    public string Duration { get; set; } = string.Empty;
}

public class PatientPrescriptionDto
{
    public int PrescriptionID { get; set; }
    public DateTime Date { get; set; }
    public int DoctorID { get; set; }
    public string DoctorName { get; set; } = string.Empty;
    public bool Status { get; set; }
    public List<PatientPrescriptionItemDto> Items { get; set; } = new();
}

public class PatientEmrDto
{
    public int EmrId { get; set; }
    public DateTime Date { get; set; }
    public string Diagnosis { get; set; } = string.Empty;
    public string TreatmentPlan { get; set; } = string.Empty;
    public int DoctorID { get; set; }
    public string DoctorName { get; set; } = string.Empty;
    public List<PatientPrescriptionDto> Prescriptions { get; set; } = new();
}
