import { Injectable } from '@angular/core';
import { MISDump } from '../models/lob.model';

@Injectable({
  providedIn: 'root'
})
export class CsvExportService {
  exportToCSV(data: MISDump[], filename: string) {
    if (!data || data.length === 0) {
      alert('No data to export');
      return;
    }

    // Step 1: Map only required fields
    const formatted = data.map(row => ({
      associateId: row.associateId,
      associateName: row.associateName,
      gender: row.gender,
      courseName: row.courseName,
      attendanceStatus: row.attendanceStatus
    }));

    // Step 2: Define headers
    const headers = ['Associate ID', 'Associate Name', 'Gender', 'Course Name', 'Attendance Status'];

    // Step 3: Build TSV (tab-separated values) content
    const csvContent = [
      headers.join('\t'),
      ...formatted.map(row =>
        `${row.associateId || ''}\t${row.associateName || ''}\t${row.gender || ''}\t${row.courseName || ''}\t${row.attendanceStatus || ''}`
      )
    ].join('\n');

    // Step 4: Export
    const blob = new Blob([csvContent], { type: 'text/tab-separated-values;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.tsv`);
    link.style.visibility = 'hidden';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
