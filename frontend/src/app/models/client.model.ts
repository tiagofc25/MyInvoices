export interface Client {
  id: string;
  companyName: string;
  siret: string;
  vatNumber: string;
  address: string;
  email: string;
  phone: string;
  createdAt: Date;
}