using System;
using MediCore.Api.DTOs.LabTestDto;
using MediCore.Domain.Entities;

namespace MediCore.Api.Services.LabTestServices;

public interface ILabTestService
{
    Task<int> AddLabTestAsync(LabTestRequestDto dto, int id);
    Task<List<LabTestResponseDto>> GetPendingLabTestsAsync();

    /// <summary>
    /// Returns all lab tests + (optional) reports for the given patient,
    /// shaped for the patient-facing medical-record screen.
    /// </summary>
    Task<List<PatientLabTestDto>> GetLabTestsForPatientAsync(int patientId);
}
