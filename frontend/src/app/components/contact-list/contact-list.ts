import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ContactService, Contact, PaginatedResponse } from '../../services/contact';
import { CompanyService, Company } from '../../services/company';
import { DeleteConfirmationModalComponent } from '../delete-confirmation-modal/delete-confirmation-modal.component';

@Component({
  selector: 'app-contact-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, DeleteConfirmationModalComponent],
  templateUrl: './contact-list.html',
  styleUrls: ['./contact-list.css']
})
export class ContactListComponent implements OnInit {
  contacts: Contact[] = [];
  companies: Company[] = [];
  currentPage = 1;
  totalPages = 1;
  sortBy = 'firstname';
  sortDirection: 'asc' | 'desc' = 'asc';
  searchTerm = '';
  selectedCompanyId: number | null = null;
  loading = false;
  errorMessage = '';
  showDeleteModal = false;
  deleteContactId: number | null = null;
  deleteContactName = '';

  constructor(
    private contactService: ContactService,
    private companyService: CompanyService
  ) {}

  ngOnInit(): void {
    this.loadCompanies();
    this.loadContacts();
  }

  loadCompanies(): void {
    this.companyService.getCompanies().subscribe({
      next: (companies) => {
        this.companies = companies;
      },
      error: (err) => {
        console.error('Error loading companies:', err);
        this.errorMessage = 'Failed to load companies';
      }
    });
  }

  loadContacts(): void {
    this.loading = true;
    this.errorMessage = '';

    this.contactService.getContacts(
      this.currentPage,
      this.sortBy,
      this.sortDirection,
      this.searchTerm,
      this.selectedCompanyId || undefined
    ).subscribe({
      next: (response: PaginatedResponse) => {
        this.contacts = response.data;
        this.totalPages = Math.ceil(response.total / response.per_page);
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading contacts:', err);
        this.errorMessage = 'Failed to load contacts';
        this.loading = false;
      }
    });
  }

  onSort(column: string): void {
    if (this.sortBy === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = column;
      this.sortDirection = 'asc';
    }
    this.currentPage = 1;
    this.loadContacts();
  }

  onSearch(): void {
    this.currentPage = 1;
    this.loadContacts();
  }

  onFilterByCompany(): void {
    this.currentPage = 1;
    this.loadContacts();
  }

  onDelete(id: number): void {
    const contact = this.contacts.find(c => c.id === id);
    if (contact) {
      this.deleteContactId = id;
      this.deleteContactName = `${contact.firstname} ${contact.lastname}`;
      this.showDeleteModal = true;
    }
  }

  onConfirmDelete(): void {
    if (this.deleteContactId) {
      this.contactService.deleteContact(this.deleteContactId).subscribe({
        next: () => {
          this.showDeleteModal = false;
          this.deleteContactId = null;
          this.loadContacts();
        },
        error: (err) => {
          console.error('Error deleting contact:', err);
          this.errorMessage = 'Failed to delete contact';
          this.showDeleteModal = false;
        }
      });
    }
  }

  onCancelDelete(): void {
    this.showDeleteModal = false;
    this.deleteContactId = null;
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadContacts();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.loadContacts();
    }
  }

  getCompanyName(companyId: number): string {
    const company = this.companies.find(c => c.id === companyId);
    return company ? company.name : 'Unknown';
  }

  onClearSearch(): void {
  this.searchTerm = '';
  this.selectedCompanyId = null;
  this.currentPage = 1;
  this.loadContacts();
}

}
