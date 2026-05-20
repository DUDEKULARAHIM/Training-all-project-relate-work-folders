using System;
using System.Collections.Generic;

namespace MediCore.Api.DTOs.AppointmentDtos;

public class CreateScheduleResponseDto
{
    public int Created { get; set; }
    public int Skipped { get; set; }
    public List<ScheduleResponseDto> Slots { get; set; } = new();
}
