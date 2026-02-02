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
  total: number;
  per_page: number;
  current_page: number;
}

@Injectable({
  providedIn: 'root'
})
export class ContactService {
  private apiUrl = 'http://localhost:3000/api/contacts';

  constructor(private http: HttpClient) { }

  getContacts(
    page: number = 1,
    sortBy: string = 'firstname',
    sortDirection: string = 'asc',
    search: string = '',
    companyId?: number
  ): Observable<PaginatedResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('sort', sortBy)
      .set('direction', sortDirection);

    if (search) {
      params = params.set('search', search);
    }
    if (companyId) {
      params = params.set('company_id', companyId.toString());
    }

    return this.http.get<PaginatedResponse>(this.apiUrl, { params });
  }

  getContact(id: number): Observable<Contact> {
    return this.http.get<Contact>(`${this.apiUrl}/${id}`);
  }

  getContactsByArea(): Observable<any[]> {
    return this.http.get<any[]>('http://localhost:3000/api/report/contacts-by-area');
  }

  createContact(contact: Contact): Observable<Contact> {
    return this.http.post<Contact>(this.apiUrl, contact);
  }

  updateContact(id: number, contact: Contact): Observable<Contact> {
    return this.http.put<Contact>(`${this.apiUrl}/${id}`, contact);
  }

  deleteContact(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
