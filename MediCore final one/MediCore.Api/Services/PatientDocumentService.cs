using MediCore.Api.DTOs;
using MediCore.Api.Mapper;
using MediCore.Api.Repository;
using MediCore.Api.Utilities;
using MediCore.Domain.Exceptions;

namespace MediCore.Api.Services;

public class PatientDocumentService : IPatientDocumentService
{
    private readonly IPatientDocumentRepository _repository;

    public PatientDocumentService(IPatientDocumentRepository repository)
    {
        _repository = repository;
    }

    public Task DeleteDocumentAsync(string documentId)
        => _repository.DeleteDocumentAsync(documentId);

    public async Task<IEnumerable<ResponsePatientDocumentDto>> GetAllDocumentAsync()
    {
        var docs = await _repository.GetAllDocumentAsync();
        return docs.ToResponseDtoList();
    }

    public async Task<ResponsePatientDocumentDto?> GetDocumentByIdAsync(string documentId)
    {
        var doc = await _repository.GetDocumentByIdAsync(documentId)
            ?? throw new PatientException(ErrorMessages.PatientDocumentNotFound, 404);
        return doc.ToResponseDto();
    }

    public async Task UploadDocumentAsync(string patientId, RequestPatientDocumentDto dto)
    {
        var doc = dto.ToEntity();
        doc.PatientID = patientId;
        doc.UploadedDate = DateTime.UtcNow;
        await _repository.UploadDocumentAsync(doc);
    }

    public async Task<ResponsePatientDocumentDto> GetDocumentByPatientIdAsync(string patientId)
    {
        var doc = await _repository.GetDocumentByPatientIdAsync(patientId)
            ?? throw new PatientException(ErrorMessages.PatientDocumentNotFound, 404);
        return doc.ToResponseDto();
    }
}
