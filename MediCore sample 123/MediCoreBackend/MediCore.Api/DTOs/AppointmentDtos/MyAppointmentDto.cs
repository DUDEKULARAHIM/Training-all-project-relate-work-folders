using System;

namespace MediCore.Api.DTOs.AppointmentDtos;

public class MyAppointmentDto
{
    public int AppointmentID { get; set; }
    public int DoctorID { get; set; }
    public string DoctorName { get; set; } = string.Empty;
    public string? Speciality { get; set; }
    public DateOnly Date { get; set; }
    public TimeOnly Time { get; set; }
    public string Status { get; set; } = string.Empty;
}
