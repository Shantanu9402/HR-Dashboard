import { Component, OnInit, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { KpiCardComponent } from '../kpi-card/kpi-card.component';
import { ApiService } from '../../services/api.service';
import { LobService } from '../../services/lob.service';
import { CsvExportService } from '../../services/csv-export.service';
import { Calendar, Enrollment, MISData, MISDump } from '../../models/lob.model';

@Component({
  selector: 'app-business-overview',
  standalone: true,
  imports: [CommonModule, FormsModule, KpiCardComponent],
  templateUrl: './business-overview.component.html',
  styleUrls: ['./business-overview.component.css']
})
export class BusinessOverviewComponent implements OnInit {
  selectedYear: number = 2025;   // default year
  selectedMonth: string = 'December'; // default month

  months: string[] = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  onSearch() {
    // Your search logic here
    console.log('Searching for:', this.selectedYear, this.selectedMonth);
    this.loadData(); // or any other function you want to trigger
  }
  selectedLOB = this.lobService.selectedLOB;

  kpiData = {
    totalNominations: 0,
    actualAttendance: 0,
    noShowRate: 0,
    programsNext90Days: 0,
    totalSeats: 0,
    monthGrowth: 0
  };

  calendars: Calendar[] = [];
  filteredCalendars: MISDump[] = [];
  // selectedMonth: string = 'February';
  // months = ['February', 'March', 'April'];

  noShowByLOB: { lob: string; rate: number }[] = [];

  exportFilters = {
    month: this.selectedMonth,
    year: new Date().getFullYear() - 1,
    program: '',
    grade: ''
  };

  availablePrograms: string[] = [];
  availableGrades: string[] = [];
  loading = false;
  Math = Math;

  constructor(
    private apiService: ApiService,
    private lobService: LobService,
    private csvExportService: CsvExportService
  ) {
    effect(() => {
      const lob = this.selectedLOB();
      this.loadData();
    });
  }

  ngOnInit() {
    this.loadData();
  }

  async loadData() {
    this.loading = true;
    try {
      const currentYear = new Date().getFullYear();
      const [calendars, enrollments, misData, misDump] = await Promise.all([
        this.apiService.getCalendarsByYear(currentYear).toPromise(),
        this.apiService.getAllEnrollments().toPromise(),
        this.apiService.getAllMIS().toPromise(),
        this.apiService.getAllMISDump().toPromise()   // <-- returns MISDump[]
      ]);

      //console.log(enrollments);
      // console.log(calendars);
      console.log(misDump);
      this.calendars = calendars || [];
      this.filterCalendarsByMonth(misDump || []);
      this.calculateKPIs(enrollments || [], misData || [], misDump || []);
      this.calculateNoShowByLOB(misData || []);
      this.extractAvailablePrograms(misDump || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      this.loading = false;
    }
  }


  filterCalendarsByMonth(misDump: MISDump[]) {
    // Helper: derive record year from quarterDetail
    function getRecordYear(quarterDetail: string): number {
      const [quarter, fy] = quarterDetail.split(" ");
      const [start, end] = fy.split("-");
      const startYear = 2000 + parseInt(start); // e.g. 2025
      const endYear = 2000 + parseInt(end);     // e.g. 2026

      switch (quarter) {
        case "Q1": return startYear; // Apr–Jun
        case "Q2": return startYear; // Jul–Sep
        case "Q3": return startYear; // Oct–Dec
        case "Q4": return endYear;   // Jan–Mar
        default: return startYear;
      }
    }

    // Helper: normalize date formats to dd-MM-yyyy
    function normalizeDate(rawDate: string): string {
      if (!rawDate) return "";
      const cleaned = rawDate.replace(/(\d+)(st|nd|rd|th)/i, "$1"); // remove suffixes
      const parsed = new Date(cleaned);
      if (!isNaN(parsed.getTime())) {
        const day = String(parsed.getDate()).padStart(2, "0");
        const month = String(parsed.getMonth() + 1).padStart(2, "0");
        const year = parsed.getFullYear();
        return `${day}-${month}-${year}`;
      }
      return rawDate; // fallback if parsing fails
    }

    // Step 1: filter by LOB
    const lobEnrollments = misDump.filter(e =>
      e.associateLob?.trim().toLowerCase() === this.selectedLOB()?.trim().toLowerCase()
    );

    // Step 2: filter by selected month + year
    const monthFiltered = lobEnrollments.filter(e => {
      if (e.month && e.quarterDetail) {
        const recordYear = getRecordYear(e.quarterDetail);
        return (
          e.month.toLowerCase().trim() === this.selectedMonth.toLowerCase().trim() &&
          Number(recordYear) === Number(this.selectedYear)
        );
      }
      return false;
    });

    // Step 3: group by courseName and increment enrolled
    const grouped: { [courseName: string]: MISDump } = {};
    monthFiltered.forEach(e => {
      const key = e.courseName;
      if (!grouped[key]) {
        grouped[key] = {
          ...e,
          enrolled: 1,
          startDate: normalizeDate(e.startDate),
          endDate: normalizeDate(e.endDate),
        };
      } else {
        grouped[key].enrolled = (grouped[key].enrolled || 0) + 1;
      }
    });

    // Step 4: assign to filteredCalendars
    this.filteredCalendars = Object.values(grouped);
  }


  calculateKPIs(enrollments: Enrollment[], misData: MISData[], misDump: MISDump[]) {
    // Filter enrollments by selected LOB
    function getRecordYear(quarterDetail: string): number {
      const [quarter, fy] = quarterDetail.split(" ");
      const [start, end] = fy.split("-");
      const startYear = 2000 + parseInt(start); // e.g. 2025
      const endYear = 2000 + parseInt(end);     // e.g. 2026

      switch (quarter) {
        case "Q1":
          return startYear;// Apr–Jun
        case "Q2":
          return startYear;// Jul–Sep
        case "Q3":
          return startYear; // Oct–Dec
        case "Q4": // Jan–Mar
          return endYear;   // belongs to second year of FY
        default:
          return startYear; // fallback
      }
    }

    //total Enrollments
    const lobEnrollments = misDump.filter(e => {
      return e.associateLob?.trim().toLowerCase() === this.selectedLOB()?.trim().toLowerCase()
    });

    // ✅ Get current month name (e.g., "March")
    const parseDate = (ts: string) => {
      // ts = "06-03-2026 11:34:16"
      const [datePart, timePart] = ts.split(" ");
      const [day, month, year] = datePart.split("-");
      return new Date(`${year}-${month}-${day}T${timePart}`);
    };
    console.log(lobEnrollments);

    // filter enrollment
    const TotalEnrollments = lobEnrollments.filter(e => {
      if (e.month && e.quarterDetail) {
        const recordYear = getRecordYear(e.quarterDetail);
        return e.month?.toLowerCase().trim() === this.selectedMonth?.toLowerCase().trim() && Number(recordYear) === Number(this.selectedYear)
      }
      return false;
    });

    // present enrollment
    const Present = TotalEnrollments.filter(e => {
      if (e.attendanceStatus?.toLowerCase() === "present" && e.month && e.quarterDetail) {
        const recordYear = getRecordYear(e.quarterDetail);

        return e.month?.toLowerCase().trim() === this.selectedMonth?.toLowerCase().trim() && Number(recordYear) === Number(this.selectedYear)

      }
      return false;
    });
    console.log(TotalEnrollments)
    console.log(Present);
    // ✅ Set KPI value to current month total nominations
    // Month growth (placeholder logic)
    const months = [
      "january", "february", "march", "april", "may", "june",
      "july", "august", "september", "october", "november", "december"
    ];
    const index = months.indexOf(this.selectedMonth.toLowerCase());
    let prevMonth: string;
    let prevYear: number;
    if (index === 0) {
      prevMonth = "december";
      prevYear = this.selectedYear - 1;
    } else {
      prevMonth = months[index - 1];
      prevYear = this.selectedYear;
    }
    // Previous month count
    const prevCount = lobEnrollments.filter(e => {
      return e.month.toLowerCase().trim() === prevMonth.toLowerCase().trim()
    }
    ).length;
    console.log(prevCount)
    // Growth %
    let percentageChange = 0;
    if (prevCount > 0) {
      percentageChange = ((TotalEnrollments.length - prevCount) / prevCount) * 100;
    } else {
      percentageChange = TotalEnrollments.length > 0 ? 100 : 0;
    }
    this.kpiData.monthGrowth = parseFloat(percentageChange.toFixed(2));
    this.kpiData.actualAttendance = Present.length;
    this.kpiData.totalNominations = TotalEnrollments.length;

    //No show rate

    const rate = TotalEnrollments.length > 0
      ? Math.round(((TotalEnrollments.length - Present.length) / TotalEnrollments.length) * 100 * 10) / 10
      : 0;
    this.kpiData.noShowRate = rate;
    // Programs in next 90 days
    const next90Days = new Date();
    next90Days.setDate(next90Days.getDate() + 90);
    const upcomingPrograms = this.calendars.filter(cal => {
      const startDate = new Date(cal.startDate);
      return startDate >= new Date() && startDate <= next90Days;
    });
    this.kpiData.programsNext90Days = upcomingPrograms.length;
    this.kpiData.totalSeats = upcomingPrograms.reduce((sum, p) => sum + (p.maxCapacity || 0), 0);


  }



  calculateNoShowByLOB(misData: MISData[]) {
    const lobOptions = ['IGTB', 'IGCB', 'IAI', 'ISA', 'CORP', 'CTOO', 'GSO'];
    this.noShowByLOB = lobOptions.map(lob => {
      const lobData = misData.filter(m => m.associateLob === lob);
      const absent = lobData.filter(m =>
        m.attendanceStatus === 'Absent' || m.attendanceStatus === 'No-Show'
      ).length;
      const rate = lobData.length > 0
        ? Math.round((absent / lobData.length) * 100 * 10) / 10
        : 0;
      return { lob, rate };
    });
  }

  extractAvailablePrograms(misDump: MISDump[]) {
    const grades = new Set(misDump.map(c => c.associateGrade).filter(g => !!g));
    this.availableGrades = Array.from(grades);
  }

  async exportData() {
    try {
      this.loading = true;

      // Step 1: Fetch MISDump data
      let misDump: MISDump[] = await this.apiService.getAllMISDump().toPromise() || [];

      // Step 2: Filter by selected LOB
      let filtered = misDump.filter(e =>
        e.associateLob?.trim().toLowerCase() === this.selectedLOB()?.trim().toLowerCase()
      );

      // Step 3: Filter by month
      if (this.exportFilters.month) {
        filtered = filtered.filter(e =>
          e.month?.toLowerCase().trim() === this.exportFilters.month.toLowerCase().trim()
        );
      }

      // Step 4: Filter by year
      // if (this.exportFilters.year) {
      //   filtered = filtered.filter(e =>
      //     Number(e.year) === Number(this.exportFilters.year)
      //   );
      // }


      // Step 6: Filter by program
      if (this.exportFilters.program) {
        filtered = filtered.filter(e => e.courseName === this.exportFilters.program);
      }

      // Step 7: Filter by grade
      if (this.exportFilters.grade) {
        filtered = filtered.filter(e => e.associateGrade === this.exportFilters.grade);
      }

      // Step 8: Export to CSV
      this.csvExportService.exportToCSV(filtered, `misdump_data_${this.selectedLOB()}`);
    } catch (error) {
      console.error('Error exporting data:', error);
      alert('Failed to export data');
    } finally {
      this.loading = false;
    }
  }

  viewNominations(calendar: Calendar) {
    alert(`Viewing nominations for ${calendar.courseName}`);
  }
  showPopup = false;
  popupEmployees: any[] = [];

  // openPopup(calendar: any) {
  //   this.apiService.getAllMISDump().subscribe(data => {
  //     this.popupEmployees = data
  //       .filter((row: any) =>
  //         row.courseName === calendar.courseName &&
  //         row.associateLob === this.selectedLOB()   // filter by LOB
  //       )
  //       .map((row: any) => ({
  //         associateId: row.associateId,
  //         associateName: row.associateName,
  //         gender: row.gender,
  //         associateGrade: row.associateGrade,
  //         associateLocation: row.associateLocation
  //       }));

  //     this.showPopup = true;
  //   });

openPopup(calendar: any) {
  this.apiService.getAllMISDump().subscribe(data => {
    this.popupEmployees = data
      .filter((row: any) => {
        const courseMatch = row.courseName === calendar.courseName;
        const lobMatch = !this.selectedLOB() || 
                         row.associateLob.toLowerCase().trim() === this.selectedLOB().toLowerCase().trim();
        const lobMonth=row.month.toLowerCase().trim().includes(this.selectedMonth.toLowerCase().trim())
        return courseMatch && lobMatch&&lobMonth;
      })
      .map((row: any) => ({
        associateId: row.associateId,
        associateName: row.associateName,
        gender: row.gender,
        associateGrade: row.associateGrade,
        associateMode:row.modeOrLocation
      }));

    this.showPopup = true;
  });
}

  closePopup() {
    this.showPopup = false;
    this.popupEmployees = [];
  }

}
