import { Routes } from '@angular/router';
import { ContactListComponent } from './components/contact-list/contact-list';
import { ContactFormComponent } from './components/contact-form/contact-form';
import { ContactReportComponent } from './components/contact-report/contact-report';

export const routes: Routes = [
  { path: '', redirectTo: '/contacts', pathMatch: 'full' },
  { path: 'contacts', component: ContactListComponent },
  { path: 'contacts/new', component: ContactFormComponent},
  { path: 'contacts/:id/edit', component: ContactFormComponent},
  { path: 'report', component: ContactReportComponent },
];
