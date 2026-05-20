using System;
using System.Collections.Generic;

namespace MediCore.Api.DTOs.AppointmentDtos;

public class CreateScheduleRequestDto
{
    public DateOnly Date { get; set; }
    public List<TimeOnly> TimeSlots { get; set; } = new();
}
