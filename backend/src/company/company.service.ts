import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Company } from './entities/company.entity';
import { CompanyAlreadyExistsException, CompanyCreationFailedException, CompanyNotFoundException } from './exceptions/company.exceptions';



@Injectable()
export class CompanyService {
  constructor(
    @InjectRepository(Company)
    private companyRepository: Repository<Company>,
  ) {}


  async create(createCompanyDto: CreateCompanyDto): Promise<Company> {
    const existing = await this.companyRepository.findOne({
      where: { siret: createCompanyDto.siret },
    });
    
    if (existing) {
      throw new CompanyAlreadyExistsException(createCompanyDto.siret);
    }

    const company = this.companyRepository.create(createCompanyDto);
    return this.companyRepository.save(company);
  }

  async findAll(): Promise<Company[]> {
    return await this.companyRepository.find();
  }

  async findOne(id: number): Promise<Company> {
    const company = await this.companyRepository.findOne({ where: { id } });
    
    if (!company) {
      throw new CompanyNotFoundException(id);
    }
    
    return company;
  }

  async update(id: number, updateCompanyDto: UpdateCompanyDto): Promise<Company> {
      const company = await this.findOne(id);

      if(updateCompanyDto.siret) {
        const existing = await this.companyRepository.findOne({ where: { siret: updateCompanyDto.siret } });
        if(existing) {
          throw new CompanyAlreadyExistsException(updateCompanyDto.siret);
        }
      }

      Object.assign(company, updateCompanyDto);

      return await this.companyRepository.save(company);
  }

  async remove(id: number): Promise<void> {
    await this.findOne(id);
    await this.companyRepository.delete(id);
  }
}
