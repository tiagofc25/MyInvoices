import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Company } from '../models/company.model';
import { MockDataService } from './mock-data.services';

@Injectable({
  providedIn: 'root'
})
export class CompanyService {
  constructor(private mockData: MockDataService) {}

  getCompany(): Observable<Company> {
    return this.mockData.company$;
  }

  updateCompany(company: Company): void {
    this.mockData.updateCompany(company);
  }
}
