import { Component, OnInit, effect, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { KpiCardComponent } from '../kpi-card/kpi-card.component';
import { ApiService } from '../../services/api.service';
import { LobService } from '../../services/lob.service';

declare var Chart: any; 

interface RecurringNoShow { 
  employeeName: string;
  department: string;
  course: string;
  noShowCount: number;
}

@Component({
  selector: 'app-no-show-analytics',
  standalone: true,
  imports: [CommonModule, FormsModule, KpiCardComponent],
  templateUrl: './no-show-analytics.component.html',
  styleUrls: ['./no-show-analytics.component.css']
})
export class NoShowAnalyticsComponent implements OnInit, AfterViewInit {
  selectedLOB = this.lobService.selectedLOB;
  selectedYear: number = 2025; // Matching Business Overview default

  kpiData = {
    noShowRateYear: 0,
    noShowCountYear: 0,
    noShowRateMonth: 0,
    noShowCountMonth: 0,
    targetRate: 10
  };

  selectedMonth: string = 'December';
  availableMonths: string[] = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  monthlyTrendChart: any;
  courseNoShowChart: any;
  departmentComparison: { department: string; rate: number; distance: number }[] = [];
  recurringNoShows: RecurringNoShow[] = [];
  loading = false;

  constructor(
    private apiService: ApiService,
    private lobService: LobService
  ) {
    effect(() => {
      console.log('--- LOB Changed to:', this.selectedLOB(), '---');
      this.loadData();
    });
  }

  ngOnInit() {
    this.loadData();
  }

  ngAfterViewInit() {
    this.loadChartLibrary();
  }

  // Helper to determine year based on Quarter Detail (Matches Business Overview)
  private getRecordYear(quarterDetail: string): number {
    if (!quarterDetail) return this.selectedYear;
    const [quarter, fy] = quarterDetail.split(" ");
    const [start, end] = fy.split("-");
    const startYear = 2000 + parseInt(start);
    const endYear = 2000 + parseInt(end);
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
    this.apiService.getAllMISDump().subscribe({
      next: (data: any[]) => {
        if (data && data.length > 0) {
          this.calculateKPIs(data);
          this.updateMonthlyTrendChart(data);
          this.calculateDepartmentComparison(data);
          this.identifyRecurringNoShows(data);
          this.updateCourseWiseChart(data);
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Fetch Error:', error);
        this.loading = false;
      }
    });
  }

  calculateKPIs(allData: any[]) {
    const currentLob = this.selectedLOB()?.trim().toLowerCase();
    const currentMonth = this.selectedMonth.toLowerCase().trim();
    
    // 1. Filter by LOB first
    const lobData = allData.filter(d => 
      d.associateLob?.trim().toLowerCase() === currentLob
    );

    // 2. Yearly Data (Records matching selected year)
    const lobYearData = lobData.filter(d => this.getRecordYear(d.quarterDetail) === this.selectedYear);

    // 3. Monthly Data
    const lobMonthData = lobYearData.filter(d => 
      d.month?.toLowerCase().trim() === currentMonth
    );

    // Logic: No Show = Total - Present (Matches Business Overview)
    const totalMonth = lobMonthData.length;
    const presentMonth = lobMonthData.filter(d => d.attendanceStatus?.toLowerCase() === "present").length;
    
    this.kpiData.noShowCountMonth = totalMonth - presentMonth;
    this.kpiData.noShowRateMonth = totalMonth > 0
      ? Math.round(((totalMonth - presentMonth) / totalMonth) * 100 * 10) / 10
      : 0;

    const totalYear = lobYearData.length;
    const presentYear = lobYearData.filter(d => d.attendanceStatus?.toLowerCase() === "present").length;
    
    this.kpiData.noShowCountYear = totalYear - presentYear;
    this.kpiData.noShowRateYear = totalYear > 0
      ? Math.round(((totalYear - presentYear) / totalYear) * 100 * 10) / 10
      : 0;

    console.log(`%c --- SYNCED STATS (${this.selectedMonth}) --- `, 'background: #222; color: #bada55');
    console.log(`Total: ${totalMonth}, Present: ${presentMonth}, No-Shows: ${this.kpiData.noShowCountMonth}`);
  }

  calculateDepartmentComparison(allData: any[]) {
    const currentLob = this.selectedLOB()?.trim().toLowerCase();
    const lobData = allData.filter(d => 
      d.associateLob?.trim().toLowerCase() === currentLob && 
      this.getRecordYear(d.quarterDetail) === this.selectedYear
    );
    
    const uniqueProducts = [...new Set(lobData.map(d => d.product))].filter(p => p);
    
    this.departmentComparison = uniqueProducts.map(prod => {
      const prodData = lobData.filter(d => d.product === prod);
      const present = prodData.filter(d => d.attendanceStatus?.toLowerCase() === "present").length;
      const noShows = prodData.length - present;

      const rate = prodData.length > 0 ? Math.round((noShows / prodData.length) * 100 * 10) / 10 : 0;
      return { department: prod, rate: rate, distance: Math.abs(rate - 10) };
    }).sort((a, b) => b.rate - a.rate).slice(0, 5);
  }

  updateCourseWiseChart(allData: any[]) {
    const currentLob = this.selectedLOB()?.trim().toLowerCase();
    const currentMonth = this.selectedMonth.toLowerCase().trim();

    const filteredData = allData.filter(d => 
      d.associateLob?.trim().toLowerCase() === currentLob &&
      d.month?.toLowerCase().trim() === currentMonth &&
      this.getRecordYear(d.quarterDetail) === this.selectedYear
    );

    const courseMap = new Map<string, { total: number, present: number, absentees: any[] }>();

    filteredData.forEach(d => {
      const cName = d.courseName || 'Unknown';
      if (!courseMap.has(cName)) {
        courseMap.set(cName, { total: 0, present: 0, absentees: [] });
      }
      
      const stats = courseMap.get(cName)!;
      stats.total++;
      
      if (d.attendanceStatus?.toLowerCase() === "present") {
        stats.present++;
      } else {
        stats.absentees.push({
          name: d.associateName,
          id: d.associateId,
          product: d.product,
          status: d.attendanceStatus || 'No Show'
        });
      }
    });

    const sorted = Array.from(courseMap.entries())
      .map(([name, stats]) => {
        const noShows = stats.total - stats.present;
        const rate = stats.total > 0 ? Math.round((noShows / stats.total) * 100) : 0;
        
        if (noShows > 0) {
          console.group(`Course: ${name} (${rate}% No-Show)`);
          console.table(stats.absentees); 
          console.groupEnd();
        }
        return { name, rate };
      })
      .filter(c => c.rate > 0)
      .sort((a, b) => b.rate - a.rate)
      .slice(0, 5);

    if (this.courseNoShowChart) {
      this.courseNoShowChart.data.labels = sorted.map(c => 
        c.name.length > 20 ? c.name.substring(0, 20) + '...' : c.name
      );
      this.courseNoShowChart.data.datasets[0].data = sorted.map(c => c.rate);
      this.courseNoShowChart.update();
    }
  }

  identifyRecurringNoShows(allData: any[]) {
    const currentLob = this.selectedLOB()?.trim().toLowerCase();
    const lobData = allData.filter(d => d.associateLob?.trim().toLowerCase() === currentLob);
    
    // Logic: Anyone not marked "present" is a no-show
    const noShowData = lobData.filter(d => d.attendanceStatus?.toLowerCase() !== 'present');

    const empMap = new Map<string, { name: string; product: string; courses: Set<string>; count: number }>();
    noShowData.forEach(d => {
      const id = d.associateId;
      if (!id) return;
      if (!empMap.has(id)) {
        empMap.set(id, { name: d.associateName, product: d.product || 'N/A', courses: new Set(), count: 0 });
      }
      const emp = empMap.get(id)!;
      emp.courses.add(d.courseName);
      emp.count++;
    });

    this.recurringNoShows = Array.from(empMap.values())
      .filter(e => e.count >= 2)
      .map(e => ({
        employeeName: e.name,
        department: e.product,
        course: Array.from(e.courses).join(', '),
        noShowCount: e.count
      }))
      .sort((a, b) => b.noShowCount - a.noShowCount).slice(0, 10);
  }

  // --- Chart Setup (Logic preserved) ---
  initializeCharts() {
    this.createMonthlyTrendChart();
    this.createCourseNoShowChart();
  }

  createMonthlyTrendChart() {
    const canvas = document.getElementById('monthlyTrendChart') as HTMLCanvasElement;
    if (!canvas || this.monthlyTrendChart) return;
    const ctx = canvas.getContext('2d');
    this.monthlyTrendChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        datasets: [
          { label: 'No-Show Rate (%)', data: Array(12).fill(0), borderColor: '#ef4444', backgroundColor: 'rgba(239, 68, 68, 0.1)', tension: 0.4, fill: true },
          { label: 'Target (10%)', data: Array(12).fill(10), borderColor: '#10b981', borderDash: [5, 5], borderWidth: 2, pointRadius: 0 }
        ]
      },
      options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true, max: 100 } } }
    });
  }

  createCourseNoShowChart() {
    const canvas = document.getElementById('courseNoShowChart') as HTMLCanvasElement;
    if (!canvas || this.courseNoShowChart) return;
    const ctx = canvas.getContext('2d');
    this.courseNoShowChart = new Chart(ctx, {
      type: 'bar',
      data: { labels: [], datasets: [{ label: 'No-Show Rate (%)', data: [], backgroundColor: '#ef4444', borderRadius: 4 }] },
      options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { beginAtZero: true, max: 100 } } }
    });
  }

  onMonthChange() {
    this.loadData();
  }

  updateMonthlyTrendChart(allData: any[]) {
    const currentLob = this.selectedLOB()?.trim().toLowerCase();
    const lobData = allData.filter(d => d.associateLob?.trim().toLowerCase() === currentLob);
    
    const monthlyRates = this.availableMonths.map(month => {
      const mLabel = month.toLowerCase().trim();
      const monthRecords = lobData.filter(d => 
        d.month?.toLowerCase().trim() === mLabel && 
        this.getRecordYear(d.quarterDetail) === this.selectedYear
      );
      if (monthRecords.length === 0) return 0;
      const present = monthRecords.filter(d => d.attendanceStatus?.toLowerCase() === "present").length;
      return Math.round(((monthRecords.length - present) / monthRecords.length) * 100);
    });

    if (this.monthlyTrendChart) {
      this.monthlyTrendChart.data.datasets[0].data = monthlyRates;
      this.monthlyTrendChart.update();
    }
  }

  getColorClass(rate: number): string {
    return rate > 10 ? 'red-dark' : 'green-dark';
  }
}