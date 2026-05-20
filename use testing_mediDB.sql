use testing_mediDB
select * from Patient
select * from [User]
select * from PatientDocument
select * from ComplianceRecord
    -- // Stores actual file content as bytes — no disk storage needed.
    -- public byte[] FileData { get; set; } = null!; Task<RoleOption?> GetUserRoleAsync(int userId);