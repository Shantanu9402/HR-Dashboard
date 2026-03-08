// import { TestBed } from '@angular/core/testing';
// import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
// import { ApiService } from './api.service';
// import { Course, Calendar, Enrollment, MISData, MISDump } from '../models/lob.model';

// describe('ApiService', () => {
//   let service: ApiService;
//   let httpMock: HttpTestingController;

//   beforeEach(() => {
//     TestBed.configureTestingModule({
//       imports: [HttpClientTestingModule],
//       providers: [ApiService]
//     });
//     service = TestBed.inject(ApiService);
//     httpMock = TestBed.inject(HttpTestingController);
//   });

//   afterEach(() => {
//     httpMock.verify();
//   });

//   // ==================== Course Service Tests ====================

//   describe('Course Service', () => {
//     it('should fetch all courses', () => {
//       const mockCourses: Course[] = [
//         { courseId: 'C001', courseName: 'Java Training', courseCategory: 'Technical', duration: '5 days' },
//         { courseId: 'C002', courseName: 'Python Training', courseCategory: 'Technical', duration: '3 days' }
//       ];

//       service.getAllCourses().subscribe(courses => {
//         expect(courses.length).toBe(2);
//         expect(courses).toEqual(mockCourses);
//       });

//       const req = httpMock.expectOne('/tca-course-service-edith/tca/api/v1/courses');
//       expect(req.request.method).toBe('GET');
//       req.flush(mockCourses);
//     });

//     it('should fetch course by ID', () => {
//       const courseId = 'C001';
//       const mockCourse: Course = { courseId: 'C001', courseName: 'Java Training', courseCategory: 'Technical', duration: '5 days' };

//       service.getCourseById(courseId).subscribe(course => {
//         expect(course).toEqual(mockCourse);
//       });

//       const req = httpMock.expectOne(`/tca-course-service-edith/tca/api/v1/courses/single/${courseId}`);
//       expect(req.request.method).toBe('GET');
//       req.flush(mockCourse);
//     });
//   });

//   // ==================== Calendar Service Tests ====================

//   describe('Calendar Service', () => {
//     it('should fetch all calendars', () => {
//       const mockCalendars: Calendar[] = [
//         { id: 1, courseId: 'C001', courseName: 'Java Training', year: 2026, month: 'February', startDate: '2026-02-01', endDate: '2026-02-05', enrolled: 20, maxCapacity: 30 }
//       ];

//       service.getAllCalendars().subscribe(calendars => {
//         expect(calendars.length).toBe(1);
//         expect(calendars).toEqual(mockCalendars);
//       });

//       const req = httpMock.expectOne('/tca-calendar-service-edith/tca/api/v1/calendars');
//       expect(req.request.method).toBe('GET');
//       req.flush(mockCalendars);
//     });

//     it('should fetch calendars by year', () => {
//       const year = 2026;
//       const mockCalendars: Calendar[] = [
//         { id: 1, courseId: 'C001', courseName: 'Java Training', year: 2026, month: 'February', startDate: '2026-02-01', endDate: '2026-02-05', enrolled: 20, maxCapacity: 30 }
//       ];

//       service.getCalendarsByYear(year).subscribe(calendars => {
//         expect(calendars.length).toBe(1);
//         expect(calendars).toEqual(mockCalendars);
//       });

//       const req = httpMock.expectOne(`/tca-calendar-service-edith/tca/api/v1/calendars/${year}`);
//       expect(req.request.method).toBe('GET');
//       req.flush(mockCalendars);
//     });

//     it('should fetch calendars by year and month', () => {
//       const year = 2026;
//       const month = 'February';
//       const mockCalendars: Calendar[] = [
//         { id: 1, courseId: 'C001', courseName: 'Java Training', year: 2026, month: 'February', startDate: '2026-02-01', endDate: '2026-02-05', enrolled: 20, maxCapacity: 30 }
//       ];

//       service.getCalendarsByYearMonth(year, month).subscribe(calendars => {
//         expect(calendars.length).toBe(1);
//         expect(calendars).toEqual(mockCalendars);
//       });

//       const req = httpMock.expectOne(`/tca-calendar-service-edith/tca/api/v1/calendars/${year}/${month}`);
//       expect(req.request.method).toBe('GET');
//       req.flush(mockCalendars);
//     });

//     it('should fetch calendar by ID', () => {
//       const id = 1;
//       const mockCalendar: Calendar = { id: 1, courseId: 'C001', courseName: 'Java Training', year: 2026, month: 'February', startDate: '2026-02-01', endDate: '2026-02-05', enrolled: 20, maxCapacity: 30 };

//       service.getCalendarById(id).subscribe(calendar => {
//         expect(calendar).toEqual(mockCalendar);
//       });

//       const req = httpMock.expectOne(`/tca-calendar-service-edith/tca/api/v1/calendars/single/${id}`);
//       expect(req.request.method).toBe('GET');
//       req.flush(mockCalendar);
//     });

//     it('should fetch calendars by course ID', () => {
//       const courseId = 'C001';
//       const mockCalendars: Calendar[] = [
//         { id: 1, courseId: 'C001', courseName: 'Java Training', year: 2026, month: 'February', startDate: '2026-02-01', endDate: '2026-02-05', enrolled: 20, maxCapacity: 30 }
//       ];

//       service.getCalendarsByCourseId(courseId).subscribe(calendars => {
//         expect(calendars.length).toBe(1);
//         expect(calendars).toEqual(mockCalendars);
//       });

//       const req = httpMock.expectOne(`/tca-calendar-service-edith/tca/api/v1/calendars/course/${courseId}`);
//       expect(req.request.method).toBe('GET');
//       req.flush(mockCalendars);
//     });
//   });

//   // ==================== Enrollment MIS Service Tests ====================

//   describe('Enrollment MIS Service - MIS Endpoints', () => {
//     it('should fetch all MIS data', () => {
//       const mockMIS: MISData[] = [
//         { associateId: 'A001', associateName: 'John Doe', associateLob: 'IGTB', associateGrade: 'T1', courseName: 'Java', programId: 1, attendanceStatus: 'Present', year: 2026, month: 'February', quarter: 'Q4', fy: '2025-26' }
//       ];

//       service.getAllMIS().subscribe(mis => {
//         expect(mis.length).toBe(1);
//         expect(mis).toEqual(mockMIS);
//       });

//       const req = httpMock.expectOne('/tca-enrollment-mis-service-edith/tca/api/v1/enrollment-mis-service/mis');
//       expect(req.request.method).toBe('GET');
//       req.flush(mockMIS);
//     });

//     it('should fetch MIS data by year', () => {
//       const year = 2026;
//       const mockMIS: MISData[] = [
//         { associateId: 'A001', associateName: 'John Doe', associateLob: 'IGTB', associateGrade: 'T1', courseName: 'Java', programId: 1, attendanceStatus: 'Present', year: 2026, month: 'February', quarter: 'Q4', fy: '2025-26' }
//       ];

//       service.getMISByYear(year).subscribe(mis => {
//         expect(mis.length).toBe(1);
//         expect(mis).toEqual(mockMIS);
//       });

//       const req = httpMock.expectOne(`/tca-enrollment-mis-service-edith/tca/api/v1/enrollment-mis-service/mis/${year}`);
//       expect(req.request.method).toBe('GET');
//       req.flush(mockMIS);
//     });

//     it('should fetch MIS data by year and month', () => {
//       const year = 2026;
//       const month = 'February';
//       const mockMIS: MISData[] = [
//         { associateId: 'A001', associateName: 'John Doe', associateLob: 'IGTB', associateGrade: 'T1', courseName: 'Java', programId: 1, attendanceStatus: 'Present', year: 2026, month: 'February', quarter: 'Q4', fy: '2025-26' }
//       ];

//       service.getMISByYearMonth(year, month).subscribe(mis => {
//         expect(mis.length).toBe(1);
//         expect(mis).toEqual(mockMIS);
//       });

//       const req = httpMock.expectOne(`/tca-enrollment-mis-service-edith/tca/api/v1/enrollment-mis-service/mis/${year}/${month}`);
//       expect(req.request.method).toBe('GET');
//       req.flush(mockMIS);
//     });
//   });

//   describe('Enrollment MIS Service - Enrollment Endpoints', () => {
//     it('should fetch all enrollments', () => {
//       const mockEnrollments: Enrollment[] = [
//         { enrollmentId: 1, programId: 1, associateId: 'A001', associateName: 'John Doe', associateMailId: 'john@example.com', associateGrade: 'T1', associateLob: 'IGTB', courseName: 'Java', timeStamp: '2026-02-01 10:00:00', attendanceStatus: 'Present' }
//       ];

//       service.getAllEnrollments().subscribe(enrollments => {
//         expect(enrollments.length).toBe(1);
//         expect(enrollments).toEqual(mockEnrollments);
//       });

//       const req = httpMock.expectOne('/tca-enrollment-mis-service-edith/tca/api/v1/enrollment-mis-service/enrollment');
//       expect(req.request.method).toBe('GET');
//       req.flush(mockEnrollments);
//     });

//     it('should fetch enrollments by year and month', () => {
//       const year = 2026;
//       const month = 'February';
//       const mockEnrollments: Enrollment[] = [
//         { enrollmentId: 1, programId: 1, associateId: 'A001', associateName: 'John Doe', associateMailId: 'john@example.com', associateGrade: 'T1', associateLob: 'IGTB', courseName: 'Java', timeStamp: '2026-02-01 10:00:00', attendanceStatus: 'Present' }
//       ];

//       service.getEnrollmentsByYearMonth(year, month).subscribe(enrollments => {
//         expect(enrollments.length).toBe(1);
//         expect(enrollments).toEqual(mockEnrollments);
//       });

//       const req = httpMock.expectOne(`/tca-enrollment-mis-service-edith/tca/api/v1/enrollment-mis-service/enrollments/${year}/${month}`);
//       expect(req.request.method).toBe('GET');
//       req.flush(mockEnrollments);
//     });

//     it('should fetch enrollments by program ID', () => {
//       const programId = 1;
//       const mockEnrollments: Enrollment[] = [
//         { enrollmentId: 1, programId: 1, associateId: 'A001', associateName: 'John Doe', associateMailId: 'john@example.com', associateGrade: 'T1', associateLob: 'IGTB', courseName: 'Java', timeStamp: '2026-02-01 10:00:00', attendanceStatus: 'Present' }
//       ];

//       service.getEnrollmentsByProgramId(programId).subscribe(enrollments => {
//         expect(enrollments.length).toBe(1);
//         expect(enrollments).toEqual(mockEnrollments);
//       });

//       const req = httpMock.expectOne(`/tca-enrollment-mis-service-edith/tca/api/v1/enrollment-mis-service/enrollment/${programId}`);
//       expect(req.request.method).toBe('GET');
//       req.flush(mockEnrollments);
//     });

//     it('should fetch enrollments by course name', () => {
//       const courseName = 'Java';
//       const mockEnrollments: Enrollment[] = [
//         { enrollmentId: 1, programId: 1, associateId: 'A001', associateName: 'John Doe', associateMailId: 'john@example.com', associateGrade: 'T1', associateLob: 'IGTB', courseName: 'Java', timeStamp: '2026-02-01 10:00:00', attendanceStatus: 'Present' }
//       ];

//       service.getEnrollmentsByCourseName(courseName).subscribe(enrollments => {
//         expect(enrollments.length).toBe(1);
//         expect(enrollments).toEqual(mockEnrollments);
//       });

//       const req = httpMock.expectOne(`/tca-enrollment-mis-service-edith/tca/api/v1/enrollment-mis-service/enrollment/courseName/${courseName}`);
//       expect(req.request.method).toBe('GET');
//       req.flush(mockEnrollments);
//     });
//   });

//   describe('Enrollment MIS Service - MIS Dump Endpoints', () => {
//     it('should fetch all MIS dump data', () => {
//       const mockMISDump: MISData[] = [
//         { associateId: 'A001', associateName: 'John Doe', associateLob: 'IGTB', associateGrade: 'T1', courseName: 'Java', programId: 1, attendanceStatus: 'Present', year: 2026, month: 'February', quarter: 'Q4', fy: '2025-26' }
//       ];

//       service.getAllMISDump().subscribe(misDump => {
//         expect(misDump.length).toBe(1);
//         expect(misDump).toEqual(mockMISDump);
//       });

//       const req = httpMock.expectOne('/tca-enrollment-mis-service-edith/tca/api/v1/learning-mis-dump');
//       expect(req.request.method).toBe('GET');
//       req.flush(mockMISDump);
//     });

//     it('should fetch MIS dump by quarter', () => {
//       const quarter = 'Q4';
//       const mockMISDump: MISData[] = [
//         { associateId: 'A001', associateName: 'John Doe', associateLob: 'IGTB', associateGrade: 'T1', courseName: 'Java', programId: 1, attendanceStatus: 'Present', year: 2026, month: 'February', quarter: 'Q4', fy: '2025-26' }
//       ];

//       service.getMISDumpByQuarter(quarter).subscribe(misDump => {
//         expect(misDump.length).toBe(1);
//         expect(misDump).toEqual(mockMISDump);
//       });

//       const req = httpMock.expectOne(`/tca-enrollment-mis-service-edith/tca/api/v1/learning-mis-dump/quarter-detail/${quarter}`);
//       expect(req.request.method).toBe('GET');
//       req.flush(mockMISDump);
//     });

//     it('should fetch MIS dump by FY', () => {
//       const fy = '2025-26';
//       const mockMISDump: MISData[] = [
//         { associateId: 'A001', associateName: 'John Doe', associateLob: 'IGTB', associateGrade: 'T1', courseName: 'Java', programId: 1, attendanceStatus: 'Present', year: 2026, month: 'February', quarter: 'Q4', fy: '2025-26' }
//       ];

//       service.getMISDumpByFY(fy).subscribe(misDump => {
//         expect(misDump.length).toBe(1);
//         expect(misDump).toEqual(mockMISDump);
//       });

//       const req = httpMock.expectOne(`/tca-enrollment-mis-service-edith/tca/api/v1/learning-mis-dump/fy/${fy}`);
//       expect(req.request.method).toBe('GET');
//       req.flush(mockMISDump);
//     });

//     it('should fetch MIS dump by attendance status', () => {
//       const status = 'Present';
//       const mockMISDump: MISData[] = [
//         { associateId: 'A001', associateName: 'John Doe', associateLob: 'IGTB', associateGrade: 'T1', courseName: 'Java', programId: 1, attendanceStatus: 'Present', year: 2026, month: 'February', quarter: 'Q4', fy: '2025-26' }
//       ];

//       service.getMISDumpByAttendance(status).subscribe(misDump => {
//         expect(misDump.length).toBe(1);
//         expect(misDump).toEqual(mockMISDump);
//       });

//       const req = httpMock.expectOne(`/tca-enrollment-mis-service-edith/tca/api/v1/learning-mis-dump/attendance-status/${status}`);
//       expect(req.request.method).toBe('GET');
//       req.flush(mockMISDump);
//     });

//     it('should fetch MIS dump by associate ID', () => {
//       const associateId = 'A001';
//       const mockMISDump: MISData[] = [
//         { associateId: 'A001', associateName: 'John Doe', associateLob: 'IGTB', associateGrade: 'T1', courseName: 'Java', programId: 1, attendanceStatus: 'Present', year: 2026, month: 'February', quarter: 'Q4', fy: '2025-26' }
//       ];

//       service.getMISDumpByAssociateId(associateId).subscribe(misDump => {
//         expect(misDump.length).toBe(1);
//         expect(misDump).toEqual(mockMISDump);
//       });

//       const req = httpMock.expectOne(`/tca-enrollment-mis-service-edith/tca/api/v1/learning-mis-dump/associate/${associateId}`);
//       expect(req.request.method).toBe('GET');
//       req.flush(mockMISDump);
//     });
//   });
// });

