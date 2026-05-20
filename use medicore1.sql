use medicore11
select * from [User]
select * from Patient
select * from Schedule
insert into [User] values ('admin','Admin','admin@gmail.com','$2a$12$oHNjHvUchp.pZJiVkn2Gy.wZtE09888BIuE7g/Z19G7DSCB2drug2','8465745362',1)
insert into [User] values ('name','Patient','@example.com','bycrypt password','password',1)

insert into Patient values('starts from 2','name','dob','gendre','address',null,1)
insert into Schedule values (22,'2026-05-07','10:00',1)




DELETE FROM [User]
WHERE RoleName = 'Patient%'
  AND Name LIKE 'Patient';

  DBCC CHECKIDENT ('[User]', RESEED, 0);
   DELETE FROM [User];
   DBCC CHECKIDENT ('[User]', RESEED, 0);
   delete from Patient
   DBCC CHECKIDENT ('Patient', RESEED, 0);





 INSERT INTO Patient VALUES
(2,'Arun Kumar','1991-03-15','Male','Chennai, TN',NULL,1),
(3,'Priya Sharma','1988-07-22','Female','Bangalore, KA',NULL,1),
(4,'Ravi Teja','1995-11-05','Male','Hyderabad, TS',NULL,1),
(5,'Sneha Iyer','1992-02-18','Female','Coimbatore, TN',NULL,1),
(6,'Vijay Anand','1985-09-30','Male','Madurai, TN',NULL,1),
(7,'Anitha Rao','1997-06-12','Female','Mysuru, KA',NULL,1),
(8,'Karthik R','1990-01-28','Male','Trichy, TN',NULL,1),
(9,'Divya Menon','1993-04-10','Female','Kochi, KL',NULL,1),
(10,'Suresh Babu','1989-08-19','Male','Salem, TN',NULL,1),
(11,'Meena Devi','1996-12-03','Female','Tirunelveli, TN',NULL,1),

(12,'Naveen Kumar','1994-05-21','Male','Erode, TN',NULL,1),
(13,'Pooja Singh','1991-10-14','Female','Delhi',NULL,1),
(14,'Manoj Patel','1987-03-01','Male','Ahmedabad, GJ',NULL,1),
(15,'Lakshmi Narayan','1995-09-07','Female','Kumbakonam, TN',NULL,1),
(16,'Rahul Verma','1992-06-25','Male','Noida, UP',NULL,1),
(17,'Bhavya Shetty','1998-01-11','Female','Udupi, KA',NULL,1),
(18,'Sathish Kumar','1986-04-17','Male','Vellore, TN',NULL,1),
(19,'Keerthana M','1999-08-29','Female','Nagercoil, TN',NULL,1),
(20,'Ajith Raj','1993-11-09','Male','Thanjavur, TN',NULL,1),
(21,'Neha Gupta','1990-02-06','Female','Jaipur, RJ',NULL,1);



INSERT INTO [User] VALUES

-- ================= DOCTORS =================
('Doctor','Dr.Arjun','arjun.doctor@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6','9110000001',1),

('Doctor','Dr.Suman','suman.doctor@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6','9110000002',1),

('Doctor','Dr.Rahul','rahul.doctor@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6','9110000003',1),

('Doctor','Dr.Meera','meera.doctor@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6','9110000004',1),

-- ================= NURSES =================
('Nurse','NurseAnu','anu.nurse@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6','9120000001',1),

('Nurse','NursePriya','priya.nurse@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6','9120000002',1),

('Nurse','NurseKavitha','kavitha.nurse@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6','9120000003',1),

('Nurse','NurseRani','rani.nurse@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6','9120000004',1),

-- ================= PHARMACISTS =================
('Pharmacist','PharmaRavi','ravi.pharma@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6','9130000001',1),

('Pharmacist','PharmaSuresh','suresh.pharma@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6','9130000002',1),

('Pharmacist','PharmaAnand','anand.pharma@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6','9130000003',1),

('Pharmacist','PharmaDeepa','deepa.pharma@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6','9130000004',1),

-- ================= LAB TECHNICIANS =================
('Lab_Technician','LabVijay','vijay.lab@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6','9140000001',1),

('Lab_Technician','LabAnita','anita.lab@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6','9140000002',1),

('Lab_Technician','LabSunil','sunil.lab@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6','9140000003',1),

('Lab_Technician','LabRekha','rekha.lab@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6','9140000004',1),

-- ================= FINANCE OFFICERS =================
('Finance_Officer','FinanceKumar','kumar.finance@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6','9150000001',1),

('Finance_Officer','FinanceDivya','divya1.finance@example.com','$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6','9150000002',1),

('Finance_Officer','FinanceRaj','raj.finance@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6','9150000003',1),

('Finance_Officer','FinanceNeha','neha.finance@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6','9150000004',1);




 
INSERT INTO Schedule VALUES
-- ====== TODAY : 2026-05-07 ======
(22,'2026-05-07','10:00',1),
(22,'2026-05-07','10:30',1),
(22,'2026-05-07','11:00',1),
(22,'2026-05-07','11:30',1),
(22,'2026-05-07','12:00',1),
(22,'2026-05-07','12:30',1),
(22,'2026-05-07','13:00',1),
(22,'2026-05-07','13:30',1),
(22,'2026-05-07','14:00',1),
(22,'2026-05-07','14:30',1),
(22,'2026-05-07','15:00',1),

 --====== TOMORROW : 2026-05-08 ======
(22,'2026-05-08','10:00',1),
(22,'2026-05-08','10:30',1),
(22,'2026-05-08','11:00',1),
(22,'2026-05-08','11:30',1),
(22,'2026-05-08','12:00',1),
(22,'2026-05-08','12:30',1),
(22,'2026-05-08','13:00',1),
(22,'2026-05-08','13:30',1),
(22,'2026-05-08','14:00',1),
(22,'2026-05-08','14:30',1),
(22,'2026-05-08','15:00',1);


INSERT INTO [User] VALUES
('Patient','Patient1','patient1@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6',
 '9000000001',1),
('Patient','Patient2','patient2@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6',
 '9000000002',1),

('Patient','Patient3','patient3@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6',
 '9000000003',1),

('Patient','Patient4','patient4@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6',
 '9000000004',1),

('Patient','Patient5','patient5@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6',
 '9000000005',1),

('Patient','Patient6','patient6@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6',
 '9000000006',1),

('Patient','Patient7','patient7@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6',
 '9000000007',1),

('Patient','Patient8','patient8@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6',
 '9000000008',1),

('Patient','Patient9','patient9@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6',
 '9000000009',1),

('Patient','Patient10','patient10@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6',
 '9000000010',1),

('Patient','Patient11','patient11@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6',
 '9000000011',1),

('Patient','Patient12','patient12@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6',
 '9000000012',1),

('Patient','Patient13','patient13@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6',
 '9000000013',1),

('Patient','Patient14','patient14@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6',
 '9000000014',1),

('Patient','Patient15','patient15@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6',
 '9000000015',1),

('Patient','Patient16','patient16@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6',
 '9000000016',1),

('Patient','Patient17','patient17@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6',
 '9000000017',1),

('Patient','Patient18','patient18@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6',
 '9000000018',1),

('Patient','Patient19','patient19@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6',
 '9000000019',1),

('Patient','Patient20','patient20@example.com',
 '$2a$10$e0NR8sWH0ZxYcFQGblE9lujZzQ6Qt1zArYdZp0qvT8iFZ8dR7q6n6',
 '9000000020',1);


