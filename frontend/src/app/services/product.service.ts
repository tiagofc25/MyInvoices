import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Product } from '../models/product.model';
import { MockDataService } from './mock-data.services';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  constructor(private mockData: MockDataService) {}

  getProducts(): Observable<Product[]> {
    return this.mockData.products$;
  }

  getProductById(id: string): Product | undefined {
    return this.mockData.getProducts().find(p => p.id === id);
  }

  addProduct(product: Omit<Product, 'id' | 'createdAt'>): void {
    const products = this.mockData.getProducts();
    const newProduct: Product = {
      ...product,
      id: Date.now().toString(),
      createdAt: new Date()
    };
    this.mockData.updateProducts([...products, newProduct]);
  }

  updateProduct(id: string, product: Partial<Product>): void {
    const products = this.mockData.getProducts();
    const index = products.findIndex(p => p.id === id);
    if (index !== -1) {
      products[index] = { ...products[index], ...product };
      this.mockData.updateProducts([...products]);
    }
  }

  deleteProduct(id: string): void {
    const products = this.mockData.getProducts().filter(p => p.id !== id);
    this.mockData.updateProducts(products);
  }
}