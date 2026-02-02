import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContactReport } from './contact-report';

describe('ContactReport', () => {
  let component: ContactReport;
  let fixture: ComponentFixture<ContactReport>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContactReport]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ContactReport);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
