namespace MediCore.Api.DTOs.LabTestDto;

public class PatientLabReportDto
{
    public int LabReportID { get; set; }
    public string FileURI { get; set; } = string.Empty;
    public DateTime Date { get; set; }
    public bool Status { get; set; }
}

public class PatientLabTestDto
{
    public int LabTestID { get; set; }
    public string Type { get; set; } = string.Empty;
    public DateTime Date { get; set; }
    public bool Status { get; set; }
    public int DoctorID { get; set; }
    public string DoctorName { get; set; } = string.Empty;
    public int? TechnicianID { get; set; }
    public string? TechnicianName { get; set; }
    public PatientLabReportDto? Report { get; set; }
}
