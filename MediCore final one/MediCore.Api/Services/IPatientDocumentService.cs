using MediCore.Api.DTOs;

namespace MediCore.Api.Services;

public interface IPatientDocumentService
{
    Task UploadDocumentAsync(string patientId, RequestPatientDocumentDto dto);
    Task<IEnumerable<ResponsePatientDocumentDto>> GetAllDocumentAsync();
    Task<ResponsePatientDocumentDto?> GetDocumentByIdAsync(string documentId);
    Task DeleteDocumentAsync(string documentId);
    Task<ResponsePatientDocumentDto> GetDocumentByPatientIdAsync(string patientId);
}
