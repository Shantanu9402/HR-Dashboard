import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Course, Calendar, Enrollment, MISData, MISDump } from '../models/lob.model';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
 // private baseUrl = 'http://172.16.110.51:8762';
  private courseServiceUrl = `/tca-course-service-edith/tca/api/v1`;
  private calendarServiceUrl = `/tca-calendar-service-edith/tca/api/v1`;
  private enrollmentServiceUrl = `/tca-enrollment-mis-service-edith/tca/api/v1`;

  constructor(private http: HttpClient) { }

  getAllCourses(): Observable<Course[]> {
    return this.http.get<Course[]>(`${this.courseServiceUrl}/courses`);
  }

  getCourseById(courseId: string): Observable<Course> {
    return this.http.get<Course>(`${this.courseServiceUrl}/courses/single/${courseId}`);
  }

  getAllCalendars(): Observable<Calendar[]> {
    return this.http.get<Calendar[]>(`${this.calendarServiceUrl}/calendars`);
  }

  getCalendarsByYear(year: number): Observable<Calendar[]> {
    return this.http.get<Calendar[]>(`${this.calendarServiceUrl}/calendars/${year}`);
  }

  getCalendarsByYearMonth(year: number, month: string): Observable<Calendar[]> {
    return this.http.get<Calendar[]>(`${this.calendarServiceUrl}/calendars/${year}/${month}`);
  }

  getCalendarById(id: number): Observable<Calendar> {
    return this.http.get<Calendar>(`${this.calendarServiceUrl}/calendars/single/${id}`);
  }

  getCalendarsByCourseId(courseId: string): Observable<Calendar[]> {
    return this.http.get<Calendar[]>(`${this.calendarServiceUrl}/calendars/course/${courseId}`);
  }

  getAllMIS(): Observable<MISData[]> {
    return this.http.get<MISData[]>(`${this.enrollmentServiceUrl}/enrollment-mis-service/mis`);
  }

  getMISByYear(year: number): Observable<MISData[]> {
    return this.http.get<MISData[]>(`${this.enrollmentServiceUrl}/enrollment-mis-service/mis/${year}`);
  }

  getMISByYearMonth(year: number, month: string): Observable<MISData[]> {
    return this.http.get<MISData[]>(`${this.enrollmentServiceUrl}/enrollment-mis-service/mis/${year}/${month}`);
  }

  getAllEnrollments(): Observable<Enrollment[]> {
    return this.http.get<Enrollment[]>(`${this.enrollmentServiceUrl}/enrollment-mis-service/enrollment`);
  }

  getEnrollmentsByYearMonth(year: number, month: string): Observable<Enrollment[]> {
    return this.http.get<Enrollment[]>(`${this.enrollmentServiceUrl}/enrollment-mis-service/enrollments/${year}/${month}`);
  }

  getEnrollmentsByProgramId(programId: number): Observable<Enrollment[]> {
    return this.http.get<Enrollment[]>(`${this.enrollmentServiceUrl}/enrollment-mis-service/enrollment/${programId}`);
  }

  getEnrollmentsByCourseName(courseName: string): Observable<Enrollment[]> {
    return this.http.get<Enrollment[]>(`${this.enrollmentServiceUrl}/enrollment-mis-service/enrollment/courseName/${courseName}`);
  }

  getAllMISDump(): Observable<MISDump[]> {
    return this.http.get<MISDump[]>(`${this.enrollmentServiceUrl}/learning-mis-dump`);
  }

  getMISDumpByQuarter(quarter: string): Observable<MISData[]> {
    return this.http.get<MISData[]>(`${this.enrollmentServiceUrl}/learning-mis-dump/quarter-detail/${quarter}`);
  }

  getMISDumpByFY(fy: string): Observable<MISData[]> {
    return this.http.get<MISData[]>(`${this.enrollmentServiceUrl}/learning-mis-dump/fy/${fy}`);
  }

  getMISDumpByAttendance(status: string): Observable<MISData[]> {
    return this.http.get<MISData[]>(`${this.enrollmentServiceUrl}/learning-mis-dump/attendance-status/${status}`);
  }

  getMISDumpByAssociateId(associateId: string): Observable<MISData[]> {
    return this.http.get<MISData[]>(`${this.enrollmentServiceUrl}/learning-mis-dump/associate/${associateId}`);
  }
}
