import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Contact {
  id: number;
  firstname: string;
  lastname: string;
  email: string;
  company_id: number;
}

export interface PaginatedResponse {
  data: Contact[];
  current_page: number;
  total: number;
  per_page: number;
}

@Injectable({
  providedIn: 'root'
})
export class ContactService {
  private apiUrl = 'http://localhost:8000/api/contacts';

  constructor(private http: HttpClient) { }

  getContacts(page: number = 1, sort?: string, direction?: string, search?: string, companyId?: number): Observable<PaginatedResponse> {
    let params = new HttpParams().set('page', page.toString());

    if (sort) params = params.set('sort', sort);
    if (direction) params = params.set('direction', direction);
    if (search) params = params.set('search', search);
    if (companyId) params = params.set('company_id', companyId.toString());

    return this.http.get<PaginatedResponse>(this.apiUrl, { params });
  }

  getContact(id: number): Observable<Contact> {
    return this.http.get<Contact>(`${this.apiUrl}/${id}`);
  }

  createContact(contact: Omit<Contact, 'id'>): Observable<Contact> {
    return this.http.post<Contact>(this.apiUrl, contact);
  }

  updateContact(id: number, contact: Partial<Contact>): Observable<Contact> {
    return this.http.put<Contact>(`${this.apiUrl}/${id}`, contact);
  }

  deleteContact(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`);
  }

  getReport(): Observable<any> {
    return this.http.get<any>('http://localhost:8000/api/report/contacts-by-area');
  }
}
