import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: '/business-overview', pathMatch: 'full' },
  {
    path: 'business-overview',
    loadComponent: () => import('./components/business-overview/business-overview.component').then(m => m.BusinessOverviewComponent)
  },
  {
    path: 'enrollment-tracker',
    loadComponent: () => import('./components/enrollment-tracker/enrollment-tracker.component').then(m => m.EnrollmentTrackerComponent)
  },
  {
    path: 'no-show-analytics',
    loadComponent: () => import('./components/no-show-analytics/no-show-analytics.component').then(m => m.NoShowAnalyticsComponent)
  }
];
