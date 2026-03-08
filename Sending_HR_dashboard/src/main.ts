import { Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { routes } from './app/app.routes';
import { LobService } from './app/services/lob.service';
import { LOB, LOB_OPTIONS } from './app/models/lob.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="app-container">
      <aside class="sidebar">
        <div class="logo-section">
          <h1 class="logo">LOB Learning Console</h1>
          <p class="logo-subtitle">Business HR Insights</p>
        </div>

        <nav class="nav-menu">
          <a
            routerLink="/business-overview"
            routerLinkActive="active"
            class="nav-item">
            <!-- <span class="nav-icon">📊</span> -->
            <span class="nav-icon material-icons">bar_chart</span>
            <span>Business Overview</span>
          </a>
          <a
            routerLink="/enrollment-tracker"
            routerLinkActive="active"
            class="nav-item">
            <!-- <span class="nav-icon">📈</span> -->
             <span class="nav-icon material-icons">trending_up</span>
            <span>Nominations Tracker</span>
          </a>
          <a
            routerLink="/no-show-analytics"
            routerLinkActive="active"
            class="nav-item">
            <!-- <span class="nav-icon">🚫</span> -->
             <span class="nav-icon material-icons">block</span>
            <span>No-Show Analytics</span>
          </a>
        </nav>

        <div class="lob-selector">
          <label class="lob-label">Select LOB</label>
          <select
            [value]="lobService.selectedLOB()"
            (change)="onLOBChange($event)"
            class="lob-dropdown">
            <option *ngFor="let lob of lobOptions" [value]="lob">{{lob}}</option>
          </select>
        </div>
      </aside>

      <main class="main-content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      height: 100vh;
    }

    .app-container {
      display: flex;
      height: 100%;
      background: #f9fafb;
    }

    .sidebar {
      width: 280px;
      background: linear-gradient(180deg, #1e293b 0%, #0f172a 100%);
      color: white;
      display: flex;
      flex-direction: column;
      padding: 24px;
      box-shadow: 4px 0 12px rgba(0,0,0,0.1);
    }

    .logo-section {
      margin-bottom: 40px;
      padding-bottom: 24px;
      border-bottom: 1px solid rgba(255,255,255,0.1);
    }

    .logo {
      font-size: 22px;
      font-weight: 700;
      margin: 0 0 8px 0;
      color: white;
    }

    .logo-subtitle {
      font-size: 13px;
      color: rgba(255,255,255,0.6);
      margin: 0;
    }

    .nav-menu {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      border-radius: 8px;
      color: rgba(255,255,255,0.7);
      text-decoration: none;
      font-weight: 500;
      transition: all 0.2s;
    }

    .nav-item:hover {
      background: rgba(255,255,255,0.1);
      color: white;
    }

    .nav-item.active {
      background: rgba(124, 58, 237, 0.8);
      color: white;
    }

    .nav-icon {
      font-size: 20px;
    }

    .lob-selector {
      background: rgba(16, 185, 129, 0.15);
      padding: 16px;
      border-radius: 12px;
      border: 1px solid rgba(16, 185, 129, 0.3);
    }

    .lob-label {
      display: block;
      font-size: 12px;
      font-weight: 600;
      color: rgba(255,255,255,0.8);
      margin-bottom: 8px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .lob-dropdown {
      width: 100%;
      padding: 10px 12px;
      background: rgba(255,255,255,0.95);
      border: none;
      border-radius: 6px;
      font-size: 15px;
      font-weight: 600;
      color: #111827;
      cursor: pointer;
      transition: all 0.2s;
    }

    .lob-dropdown:hover {
      background: white;
    }

    .lob-dropdown:focus {
      outline: 2px solid #10b981;
      outline-offset: 2px;
    }

    .main-content {
      flex: 1;
      overflow-y: auto;
      background: #f9fafb;
    }

    @media (max-width: 768px) {
      .sidebar {
        width: 240px;
      }
    }
  `]
})
export class App {
  lobOptions = LOB_OPTIONS;

  constructor(
    public lobService: LobService,
    private router: Router
  ) {}

  onLOBChange(event: Event) {
    const select = event.target as HTMLSelectElement;
    this.lobService.setLOB(select.value as LOB);
  }
}

bootstrapApplication(App, {
  providers: [
    provideRouter(routes),
    provideHttpClient()
  ]
});
