using System;
using MediCore.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace MediCore.Api.Repositories.AppointmentRepository;

public class ScheduleRepository : IScheduleRepository
{
    private readonly MediCoreDbContext _context;
    public ScheduleRepository(MediCoreDbContext context)
    {
        _context=context;
    }
    public async Task<Schedule?> GetSlotAsync(int doctorId, DateOnly date, TimeOnly timeSlot)
    {
        return await _context.Schedules.FirstOrDefaultAsync(s => s.DoctorID == doctorId && s.Date == date && s.TimeSlot == timeSlot && s.Availability == true);
    }
    public async Task<Schedule?> GetAllotedSlotAsync(int doctorId, DateOnly date, TimeOnly timeSlot)
    {
        return await _context.Schedules.FirstOrDefaultAsync(s => s.DoctorID == doctorId && s.Date == date && s.TimeSlot == timeSlot && s.Availability == false);
    }
    public async Task UpdateAsync(Schedule schedule)
    {
        _context.Schedules.Update(schedule);
        await _context.SaveChangesAsync();
    }

    public async Task<HashSet<TimeOnly>> ExistingTimesAsync(int doctorId, DateOnly date, IEnumerable<TimeOnly> candidates)
    {
        var candidateList = candidates.ToList();
        if (candidateList.Count == 0) return new HashSet<TimeOnly>();

        var hits = await _context.Schedules
            .Where(s => s.DoctorID == doctorId && s.Date == date && candidateList.Contains(s.TimeSlot))
            .Select(s => s.TimeSlot)
            .ToListAsync();

        return hits.ToHashSet();
    }

    public async Task<List<Schedule>> CreateManyAsync(List<Schedule> schedules)
    {
        if (schedules.Count == 0) return schedules;
        await _context.Schedules.AddRangeAsync(schedules);
        await _context.SaveChangesAsync();
        return schedules;
    }
}
