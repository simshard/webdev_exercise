import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ContactService } from '../../services/contact';

export interface ReportData {
  postcode: string;
  count: number;
}

@Component({
  selector: 'app-contact-report',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './contact-report.html',
  styleUrls: ['./contact-report.css']
})
export class ContactReportComponent implements OnInit {
  reportData: ReportData[] = [];
  loading = false;
  errorMessage = '';
  totalContacts = 0;

  constructor(private contactService: ContactService) {}

  ngOnInit(): void {
    this.loadReport();
  }

  loadReport(): void {
    this.loading = true;
    this.errorMessage = '';

    // Create a method in ContactService to call the report endpoint
    this.contactService.getContactsByArea().subscribe({
      next: (data: ReportData[]) => {
        console.log('Report data:', data);
        this.reportData = data;
        this.totalContacts = data.reduce((sum, item) => sum + item.count, 0);
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading report:', err);
        this.errorMessage = 'Failed to load report';
        this.loading = false;
      }
    });
  }
}
