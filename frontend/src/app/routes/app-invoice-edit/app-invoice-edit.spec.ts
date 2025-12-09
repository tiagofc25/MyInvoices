import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppInvoiceEdit } from './app-invoice-edit';

describe('AppInvoiceEdit', () => {
  let component: AppInvoiceEdit;
  let fixture: ComponentFixture<AppInvoiceEdit>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppInvoiceEdit]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AppInvoiceEdit);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
