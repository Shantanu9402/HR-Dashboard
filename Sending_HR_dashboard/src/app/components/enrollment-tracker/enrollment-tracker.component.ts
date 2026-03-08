import { Component, OnInit, effect, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { KpiCardComponent } from '../kpi-card/kpi-card.component';
import { ApiService } from '../../services/api.service';
import { LobService } from '../../services/lob.service';
import { Enrollment, MISData, MISDump } from '../../models/lob.model';
import { FormsModule } from '@angular/forms';

declare var Chart: any;

@Component({
  selector: 'app-enrollment-tracker',
  standalone: true,
  imports: [CommonModule, KpiCardComponent, FormsModule],
  templateUrl: './enrollment-tracker.component.html',
  styleUrls: ['./enrollment-tracker.component.css']
})
export class EnrollmentTrackerComponent implements OnInit, AfterViewInit {
  selectedLOB = this.lobService.selectedLOB;

  // Filter Properties
  selectedYear: number=2025;
  selectedMonth: string = "December";
  months: string[] = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  kpiData = {
    nominationsYear: 0,
    nominationsMonth: 0
  };

  coverageData = {
    enrolled: 0,
    neverEnrolled: 0
  };

  monthlyTrendChart: any;
  gradeEnrollmentChart: any;
  loading = false;

  constructor(
    private apiService: ApiService,
    private lobService: LobService
  ) {
    effect(() => {
      this.selectedLOB();
      this.loadData();
    });
  }

  ngOnInit() {
    this.loadData();
  }

  ngAfterViewInit() {
    this.loadChartLibrary();
  }

  onSearch() {
    this.loadData();
  }

  private getRecordYear(quarterDetail: string): number {
    if (!quarterDetail) return 0;
    const parts = quarterDetail.split(" ");
    if (parts.length < 2) return 0;

    const quarter = parts[0];
    const fy = parts[1];
    const fyParts = fy.split("-");

    const startYear = 2000 + parseInt(fyParts[0]);
    const endYear = 2000 + parseInt(fyParts[1]);

    return quarter === "Q4" ? endYear : startYear;
  }

  loadChartLibrary() {
    if (typeof Chart === 'undefined') {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js';
      script.onload = () => {
        setTimeout(() => this.initializeCharts(), 100);
      };
      document.head.appendChild(script);
    } else {
      setTimeout(() => this.initializeCharts(), 100);
    }
  }

  async loadData() {
    this.loading = true;
    try {
      const [misDump] = await Promise.all([
        this.apiService.getAllMISDump().toPromise()
      ]);

      const data = misDump || [];

      // 1. Calculate KPIs
      this.calculateKPIs(data);

      // 2. Filter data for Coverage based on LOB, Year, and Month
      const lobYearData = data.filter(e =>
        e.associateLob?.trim().toLowerCase() === this.selectedLOB()?.trim().toLowerCase() &&
        this.getRecordYear(e.quarterDetail || '') === Number(this.selectedYear)
      );

      const monthFilteredData = lobYearData.filter(e =>
        e.month?.toLowerCase().trim() === this.selectedMonth?.toLowerCase().trim()
      );

      // 3. Update Coverage Meter
      this.calculateCoverage(monthFilteredData);

      // 4. Update Trend Charts (Crucial: Passes all data to handle 12-month filtering internally)
      this.updateCharts(data);

      this.updateGradeChart(monthFilteredData);

    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      this.loading = false;
    }
  }

  calculateKPIs(misDump: MISDump[]) {
    const lobData = misDump.filter(e =>
      e.associateLob?.trim().toLowerCase() === this.selectedLOB()?.trim().toLowerCase()
    );

    const yearData = lobData.filter(e => {
      return e.quarterDetail && this.getRecordYear(e.quarterDetail) === Number(this.selectedYear);
    });
    this.kpiData.nominationsYear = yearData.length;

    const monthData = yearData.filter(e =>
      e.month?.toLowerCase().trim() === this.selectedMonth?.toLowerCase().trim()
    );
    this.kpiData.nominationsMonth = monthData.length;
  }

  calculateCoverage(monthFilteredData: MISDump[]) {
    const totalRecords = monthFilteredData.length;

    if (totalRecords === 0) {
      this.coverageData.enrolled = 0;
      this.coverageData.neverEnrolled = 0;
      return;
    }

    const enrolledCount = monthFilteredData.filter(e =>
      e.enrollmentStatus?.toLowerCase().trim() === 'yes'
    ).length;

    // Fix: Logical remainder handling null/no statuses
    this.coverageData.enrolled = Math.round((enrolledCount / totalRecords) * 100);
    this.coverageData.neverEnrolled = 100 - this.coverageData.enrolled;
  }

  initializeCharts() {
    this.createMonthlyTrendChart();
    this.createGradeEnrollmentChart();
  }

  createMonthlyTrendChart() {
    const canvas = document.getElementById('monthlyTrendChart') as HTMLCanvasElement;
    if (!canvas || typeof Chart === 'undefined') return;

    if (this.monthlyTrendChart) {
      this.monthlyTrendChart.destroy();
    }

    const ctx = canvas.getContext('2d');
    this.monthlyTrendChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        datasets: [{
          label: 'Enrollments',
          data: new Array(12).fill(0), 
          borderColor: '#7c3aed',
          backgroundColor: 'rgba(124, 58, 237, 0.1)',
          borderWidth: 3,
          pointBackgroundColor: '#fff',
          pointBorderColor: '#7c3aed',
          pointRadius: 4,
          tension: 0.4,
          fill: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, grid: { color: '#f3f4f6' } },
          x: { grid: { display: false } }
        }
      }
    });
  }

  

  createGradeEnrollmentChart() {
  const canvas = document.getElementById('gradeEnrollmentChart') as HTMLCanvasElement;
  if (!canvas || typeof Chart === 'undefined') return;

  const ctx = canvas.getContext('2d');
  this.gradeEnrollmentChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: [], // Populated dynamically
      datasets: [] // Populated dynamically
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
          align: 'center',
          labels: { usePointStyle: true, boxWidth: 10 }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          stacked: false // Grouped bars like your screenshot
        },
        y: {
          beginAtZero: true,
          grid: { color: '#f3f4f6' },
          ticks: { stepSize: 5 }
        }
      }
    }
  });
}

  updateCharts(allData: MISDump[]) {
    if (typeof Chart === 'undefined' || !this.monthlyTrendChart) return;

    const lobYearData = allData.filter(e =>
      e.associateLob?.trim().toLowerCase() === this.selectedLOB()?.trim().toLowerCase() &&
      this.getRecordYear(e.quarterDetail || '') === Number(this.selectedYear)
    );

    const monthlyCounts = new Array(12).fill(0);
    const monthMap: { [key: string]: number } = {
      'january': 0, 'february': 1, 'march': 2, 'april': 3, 'may': 4, 'june': 5,
      'july': 6, 'august': 7, 'september': 8, 'october': 9, 'november': 10, 'december': 11
    };

    lobYearData.forEach(e => {
      const monthName = e.month?.toLowerCase().trim();
      if (monthName && monthMap[monthName] !== undefined) {
        monthlyCounts[monthMap[monthName]]++;
      }


    });

    console.log(monthlyCounts);

    // Timeout ensures Chart.js has finished internal initialization before update
    setTimeout(() => {
        this.monthlyTrendChart.data.datasets[0].data = monthlyCounts;
        this.monthlyTrendChart.update();
    }, 0);
  }

  // Add this logic inside your EnrollmentTrackerComponent class

 updateGradeChart(monthData: MISDump[]) {
  if (typeof Chart === 'undefined' || !this.gradeEnrollmentChart) return;

  // 1. Dynamically extract all unique Courses and unique Grades for this specific month
  const uniqueCourses = [...new Set(monthData.map(e => e.courseName))].filter(Boolean);
  const uniqueGrades = [...new Set(monthData.map(e => e.associateGrade))].filter(Boolean).sort();

  // 2. Map colors to grades (using a reusable palette)
  const colorPalette = ['#7c3aed', '#a78bfa', '#c4b5fd', '#e9d5ff', '#ddd6fe', '#ede9fe'];

  const gradeDatasets = uniqueGrades.map((grade, index) => {
    return {
      label: grade, // Uses the actual grade string from MISDump
      data: uniqueCourses.map(course => {
        // Count records matching BOTH the course and the specific associateGrade
        return monthData.filter(e => 
          e.courseName === course && 
          e.associateGrade === grade
        ).length;
      }),
      backgroundColor: colorPalette[index % colorPalette.length],
      borderRadius: 4
    };
  });

  // 3. Update Chart and Handle Dynamic Scrolling
  this.gradeEnrollmentChart.data.labels = uniqueCourses;
  this.gradeEnrollmentChart.data.datasets = gradeDatasets;

  const chartWrapper = document.querySelector('.chart-wrapper') as HTMLElement;
  if (chartWrapper) {
    // Increase width by 120px for every course to ensure horizontal scrolling works
    const dynamicWidth = Math.max(100, uniqueCourses.length * 30);
    chartWrapper.style.width = `${dynamicWidth}%`; 
  }

  this.gradeEnrollmentChart.update();
}


// Ensure this is called in your loadData() method:
// const monthFilteredData = lobYearData.filter(...)
// this.updateGradeChart(monthFilteredData);
}