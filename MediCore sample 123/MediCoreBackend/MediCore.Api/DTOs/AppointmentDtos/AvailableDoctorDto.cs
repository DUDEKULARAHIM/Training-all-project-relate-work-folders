namespace MediCore.Api.DTOs.AppointmentDtos;

public class AvailableDoctorDto
{
    public int DoctorID { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public string? Speciality { get; set; }
}
