import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppInvoiceList } from './app-invoice-list';

describe('AppInvoiceList', () => {
  let component: AppInvoiceList;
  let fixture: ComponentFixture<AppInvoiceList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppInvoiceList]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AppInvoiceList);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
