using System.Security.Claims;
using MediCore.Api.DTOs;
using MediCore.Api.Mapper;
using MediCore.Api.Repository;
using MediCore.Api.Utilities;
using MediCore.Domain.Entities;
using MediCore.Domain.Enums;
using MediCore.Domain.Exceptions;

namespace MediCore.Api.Services;

public class PharmacyService : IPharmacyService
{
    private readonly IMedicineRepository _medicineRepository;
    private readonly IDispenseRepository _dispenseRepository;
    private readonly IHttpContextAccessor _httpContextAccessor;

    public PharmacyService(
        IMedicineRepository medicineRepository,
        IDispenseRepository dispenseRepository,
        IHttpContextAccessor httpContextAccessor)
    {
        _medicineRepository = medicineRepository;
        _dispenseRepository = dispenseRepository;
        _httpContextAccessor = httpContextAccessor;
    }

    private string GetUserIdFromToken()
        => _httpContextAccessor.HttpContext!.User.FindFirstValue(ClaimTypes.NameIdentifier)!;

    public async Task<MedicineResponseDto> AddMedicineAsync(AddMedicineRequestDto dto)
    {
        var medicine = dto.ToEntity();
        await _medicineRepository.AddAsync(medicine);
        return medicine.ToResponseDto();
    }

    public async Task<IEnumerable<MedicineResponseDto>> GetAllMedicinesAsync()
        => (await _medicineRepository.GetAllAsync()).ToResponseDtoList();

    public async Task<MedicineResponseDto> GetMedicineByIdAsync(string medicineId)
    {
        var m = await _medicineRepository.GetByIdAsync(medicineId) ?? throw new MedicineNotFoundException(medicineId);
        return m.ToResponseDto();
    }

    public async Task<MedicineResponseDto> UpdateStockAsync(string medicineId, UpdateStockRequestDto dto)
    {
        var medicine = await _medicineRepository.GetByIdAsync(medicineId) ?? throw new MedicineNotFoundException(medicineId);
        if (dto.Quantity <= 0)
            throw new PharmacyServiceException(ErrorMessages.StockQuantityMustBePositive);

        medicine.Stock += dto.Quantity;
        if (medicine.Status == MedicineStatus.OutOfStock)
            medicine.Status = MedicineStatus.Active;

        await _medicineRepository.UpdateAsync(medicine);
        return medicine.ToResponseDto();
    }

    public async Task<MedicineResponseDto> UpdateMedicineStatusAsync(string medicineId, UpdateMedicineStatusRequestDto dto)
    {
        var medicine = await _medicineRepository.GetByIdAsync(medicineId) ?? throw new MedicineNotFoundException(medicineId);
        medicine.Status = dto.Status;
        await _medicineRepository.UpdateAsync(medicine);
        return medicine.ToResponseDto();
    }

    public async Task<DispenseResponseDto> DispenseMedicineAsync(DispenseMedicineRequestDto dto)
    {
        var medicine = await _medicineRepository.GetByIdAsync(dto.MedicineID) ?? throw new MedicineNotFoundException(dto.MedicineID);

        if (medicine.Status == MedicineStatus.Inactive)
            throw new PharmacyServiceException(ErrorMessages.MedicineInactive(medicine.Name));

        if (medicine.ExpiryDate < DateOnly.FromDateTime(DateTime.UtcNow))
            throw new MedicineExpiredException(medicine.Name);

        if (medicine.Stock < dto.Quantity)
            throw new OutOfStockException(medicine.Name, medicine.Stock);

        if (await _dispenseRepository.GetByPrescriptionIdAsync(dto.PrescriptionID) is not null)
            throw new DuplicateDispenseException(dto.PrescriptionID);

        var dispense = new Dispense
        {
            DispenseID = IdGenerator.New(),
            MedicineID = dto.MedicineID,
            PrescriptionID = dto.PrescriptionID,
            PharmacistID = GetUserIdFromToken(),
            Quantity = dto.Quantity,
            Status = DispenseStatus.Dispensed,
            Date = DateTime.UtcNow
        };

        await _dispenseRepository.AddAsync(dispense);

        medicine.Stock -= dto.Quantity;
        if (medicine.Stock == 0) medicine.Status = MedicineStatus.OutOfStock;
        await _medicineRepository.UpdateAsync(medicine);

        dispense.Medicine = medicine;
        return dispense.ToResponseDto();
    }

    public async Task<IEnumerable<DispenseResponseDto>> GetAllDispensesAsync()
        => (await _dispenseRepository.GetAllAsync()).ToResponseDtoList();

    public async Task<DispenseResponseDto> GetDispenseByIdAsync(string dispenseId)
    {
        var d = await _dispenseRepository.GetByIdAsync(dispenseId) ?? throw new DispenseNotFoundException(dispenseId);
        return d.ToResponseDto();
    }

    public async Task<DispenseResponseDto> GetDispenseByPrescriptionAsync(string prescriptionId)
    {
        var d = await _dispenseRepository.GetByPrescriptionIdAsync(prescriptionId)
            ?? throw new PharmacyServiceException(ErrorMessages.NoDispenseForPrescription(prescriptionId), 404);
        return d.ToResponseDto();
    }
}
