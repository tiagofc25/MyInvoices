export interface Product {
  id: string;
  name: string;
  description: string;
  unitPrice: number;
  vatRate: number;
  unitType: 'Hour' | 'Day' | 'Piece' | 'Month';
  createdAt: Date;
}