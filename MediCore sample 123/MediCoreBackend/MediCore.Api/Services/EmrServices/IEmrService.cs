using MediCore.Api.DTOs.EmrDtos;   
namespace MediCore.Api.Services.EMR;

public interface IEmrService
{
    Task<List<EmrResponseDto>> GetEmrAsync(int patientId);
    Task<EmrResponseDto> CreateEmrAsync(EmrRequestDto emrRequest);

    /// <summary>
    /// Returns the patient's EMRs with their doctor name, prescriptions and prescription items
    /// fully expanded for the patient-facing medical-record screen.
    /// </summary>
    Task<List<PatientEmrDto>> GetEmrsForPatientAsync(int patientId);
}
