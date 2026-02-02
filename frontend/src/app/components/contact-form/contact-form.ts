import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { ContactService, Contact } from '../../services/contact';
import { CompanyService, Company } from '../../services/company';

@Component({
  selector: 'app-contact-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './contact-form.html',
  styleUrls: ['./contact-form.css']
})


export class ContactFormComponent implements OnInit {
  contact: Contact = {
    id: 0,
    firstname: '',
    lastname: '',
    email: '',
    company_id: 0
  };
  companies: Company[] = [];
  isEditMode = false;
  loading = false;
  errorMessage = '';
  successMessage = '';
  fieldErrors: { [key: string]: string } = {};


  constructor(
    private contactService: ContactService,
    private companyService: CompanyService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.loadCompanies();
    this.checkEditMode();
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

checkEditMode(): void {
this.route.paramMap.subscribe(params => {
    const id = params.get('id');
    //console.log('Route ID:', id);
    if (id) {
      this.isEditMode = true;
      this.loadContact(Number(id));
    }
  });
  }

  loadContact(id: number): void {
      //console.log('Loading contact:', id);
    this.contactService.getContact(id).subscribe({
      next: (contact) => {
        //console.log('Contact loaded:', contact);
        this.contact = contact;
      },
      error: (err) => {
        console.error('Error loading contact:', err);
        this.errorMessage = 'Failed to load contact';
      }
    });
  }

   validateForm(): boolean {
    this.fieldErrors = {};
    let isValid = true;

    // First Name validation
    if (!this.contact.firstname || this.contact.firstname.trim() === '') {
      this.fieldErrors['firstname'] = 'First name is required';
      isValid = false;
    } else if (this.contact.firstname.length > 45) {
      this.fieldErrors['firstname'] = 'First name must be less than 45 characters';
      isValid = false;
    }

    // Last Name validation
    if (!this.contact.lastname || this.contact.lastname.trim() === '') {
      this.fieldErrors['lastname'] = 'Last name is required';
      isValid = false;
    } else if (this.contact.lastname.length > 45) {
      this.fieldErrors['lastname'] = 'Last name must be less than 45 characters';
      isValid = false;
    }

    // Email validation
    if (!this.contact.email || this.contact.email.trim() === '') {
      this.fieldErrors['email'] = 'Email is required';
      isValid = false;
    } else if (!this.isValidEmail(this.contact.email)) {
      this.fieldErrors['email'] = 'Please enter a valid email address';
      isValid = false;
    } else if (this.contact.email.length > 90) {
      this.fieldErrors['email'] = 'Email must be less than 90 characters';
      isValid = false;
    }

    // Company validation
    if (!this.contact.company_id || this.contact.company_id === 0) {
      this.fieldErrors['company_id'] = 'Please select a company';
      isValid = false;
    }

    return isValid;
  }

  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  onSubmit(): void {
    if (!this.validateForm()) {
      this.errorMessage = 'Please fix the errors below';
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    if (this.isEditMode) {
      this.contactService.updateContact(this.contact.id, this.contact).subscribe({
  next: (response: any) => {
    // Check if response contains validation errors even with 200 status
    if (response.errors) {
      this.successMessage = '';
      const laravelErrors = response.errors;
      this.fieldErrors = {};
      for (const field in laravelErrors) {
        this.fieldErrors[field] = laravelErrors[field][0];
      }
      this.errorMessage = 'Please fix the validation errors below';
      this.loading = false;
      return;
    }

    this.successMessage = 'Contact updated successfully!';
    this.loading = false;
    setTimeout(() => this.router.navigate(['/contacts']), 1500);
  },
  error: (err) => {
    console.error('Error updating contact:', err);
    this.successMessage = '';
    this.errorMessage = err.error?.message || 'Failed to update contact';
    this.loading = false;
  }
});


    } else {
      this.contactService.createContact(this.contact).subscribe({
  next: (response: any) => {
    // Check if response contains validation errors even with 200 status
    if (response.errors) {
      this.successMessage = '';
      const laravelErrors = response.errors;
      this.fieldErrors = {};
      for (const field in laravelErrors) {
        this.fieldErrors[field] = laravelErrors[field][0];
      }
      this.errorMessage = 'Please fix the validation errors below';
      this.loading = false;
      return;
    }

    this.successMessage = 'Contact created successfully!';
    this.loading = false;
    setTimeout(() => this.router.navigate(['/contacts']), 1500);
  },
  error: (err) => {
    console.error('Error creating contact:', err);
    this.successMessage = '';
    this.errorMessage = err.error?.message || 'Failed to create contact';
    this.loading = false;
  }
});
    }
  }

  onCancel(): void {
    this.router.navigate(['/contacts']);
  }

   isFieldInvalid(fieldName: string): boolean {
    return !!this.fieldErrors[fieldName];
  }

  getFieldError(fieldName: string): string {
    return this.fieldErrors[fieldName] || '';
  }
}
