import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MessageService, ConfirmationService } from 'primeng/api';
import { 
  ProductDialogComponent, 
  ProductData 
} from './components/product-dialog/product-dialog.component';
import { ArticleService, Article } from '../../services/article.service';
import { CompanyService } from '../../services/company.service';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, ButtonModule, ToastModule, ConfirmDialogModule, ProductDialogComponent],
  providers: [MessageService, ConfirmationService],
  template: `
    <p-toast></p-toast>
    <p-confirmDialog></p-confirmDialog>
    
    <div class="products-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Produits</h1>
          <p class="page-subtitle">Gérez vos produits et services</p>
        </div>
        <button pButton label="Nouveau produit" icon="pi pi-plus" (click)="openNewProductDialog()" [loading]="isLoading"></button>
      </div>

      <!-- Loading state -->
      <div class="loading-state" *ngIf="isLoading">
        <i class="pi pi-spin pi-spinner" style="font-size: 2rem;"></i>
        <p>Chargement des produits...</p>
      </div>

      <div class="empty-state" *ngIf="!isLoading && products.length === 0">
        <div class="empty-icon">
          <i class="pi pi-box"></i>
        </div>
        <h3>Aucun produit</h3>
        <p>Ajoutez vos produits ou services pour les utiliser dans vos factures</p>
      </div>

      <!-- Liste des produits -->
      <div class="products-grid" *ngIf="!isLoading && products.length > 0">
        <div class="product-card" *ngFor="let product of products">
          <div class="product-header">
            <div class="product-icon">
              <i class="pi pi-box"></i>
            </div>
            <div class="product-actions">
              <button pButton icon="pi pi-pencil" class="p-button-text p-button-sm" (click)="editProduct(product)"></button>
              <button pButton icon="pi pi-trash" class="p-button-text p-button-danger p-button-sm" (click)="confirmDeleteProduct(product)"></button>
            </div>
          </div>
          <div class="product-info">
            <h4 class="product-name">{{ product.name }}</h4>
            <span class="product-reference" *ngIf="product.reference">{{ product.reference }}</span>
            <p class="product-description" *ngIf="product.description">{{ product.description }}</p>
          </div>
          <div class="product-footer">
            <span class="product-price">{{ product.price | currency:'EUR':'symbol':'1.2-2':'fr-FR' }}</span>
            <span class="product-unit">/ {{ getUnitLabel(product.unit) }}</span>
            <span class="product-tax">TVA {{ product.taxRate }}%</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Dialog nouveau/modifier produit -->
    <app-product-dialog
      [(visible)]="productDialogVisible"
      [product]="selectedProduct"
      [isSaving]="isSaving"
      (save)="onSaveProduct($event)"
    ></app-product-dialog>
  `,
  styles: [`
    .products-page {
      animation: fadeIn 0.3s ease;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 32px;
    }

    .page-title {
      font-size: 1.75rem;
      font-weight: 600;
      color: var(--gray-800);
      margin: 0 0 4px 0;
    }

    .page-subtitle {
      font-size: 0.9375rem;
      color: var(--gray-500);
      margin: 0;
    }

    .loading-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 64px 24px;
      color: var(--gray-500);
    }

    .loading-state i {
      margin-bottom: 16px;
      color: var(--primary-600);
    }

    .empty-state {
      background: #ffffff;
      border-radius: 12px;
      border: 1px solid var(--gray-200);
      padding: 64px 24px;
      text-align: center;
    }

    .empty-icon {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      background-color: var(--gray-100);
      color: var(--gray-400);
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 20px;
      font-size: 2rem;
    }

    .empty-state h3 {
      font-size: 1.125rem;
      font-weight: 600;
      color: var(--gray-700);
      margin: 0 0 8px 0;
    }

    .empty-state p {
      color: var(--gray-500);
      margin: 0;
    }

    /* Grille des produits */
    .products-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 20px;
    }

    .product-card {
      background: #ffffff;
      border-radius: 12px;
      border: 1px solid var(--gray-200);
      padding: 20px;
      transition: all 0.2s ease;
    }

    .product-card:hover {
      border-color: var(--gray-300);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    }

    .product-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 16px;
    }

    .product-icon {
      width: 44px;
      height: 44px;
      border-radius: 10px;
      background-color: var(--primary-50);
      color: var(--primary-600);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.25rem;
    }

    .product-actions {
      display: flex;
      gap: 4px;
    }

    .product-info {
      margin-bottom: 16px;
    }

    .product-name {
      font-size: 1rem;
      font-weight: 600;
      color: var(--gray-800);
      margin: 0 0 4px 0;
    }

    .product-reference {
      font-size: 0.8125rem;
      color: var(--gray-500);
      font-family: monospace;
    }

    .product-description {
      font-size: 0.875rem;
      color: var(--gray-600);
      margin: 8px 0 0 0;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .product-footer {
      display: flex;
      align-items: baseline;
      gap: 4px;
      padding-top: 16px;
      border-top: 1px solid var(--gray-100);
    }

    .product-price {
      font-size: 1.125rem;
      font-weight: 600;
      color: var(--primary-600);
    }

    .product-unit {
      font-size: 0.875rem;
      color: var(--gray-500);
    }

    .product-tax {
      margin-left: auto;
      font-size: 0.75rem;
      padding: 4px 8px;
      background-color: var(--gray-100);
      color: var(--gray-600);
      border-radius: 4px;
    }
  `]
})
export class ProductsComponent implements OnInit {
  products: ProductData[] = [];
  productDialogVisible = false;
  selectedProduct: ProductData | null = null;
  isSaving = false;
  isLoading = false;

  private unitLabels: { [key: string]: string } = {
    'unit': 'Unité',
    'hour': 'Heure',
    'day': 'Jour',
    'month': 'Mois',
    'package': 'Forfait',
    'kg': 'Kg',
    'liter': 'Litre',
    'meter': 'Mètre'
  };

  constructor(
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private articleService: ArticleService,
    private companyService: CompanyService
  ) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.isLoading = true;
    
    // Vérifier si une compagnie est sélectionnée
    const company = this.companyService.getCurrentCompanyFromStorage();
    if (!company || !company.id) {
      console.warn('Aucune compagnie sélectionnée');
      this.isLoading = false;
      this.products = [];
      return;
    }
    
    this.articleService.getCurrentCompanyArticles()
      .pipe(
        finalize(() => {
          this.isLoading = false;
        })
      )
      .subscribe({
        next: (articles) => {
          this.products = articles.map(article => this.mapArticleToProductData(article));
        },
        error: (error) => {
          console.error('Erreur lors du chargement des produits:', error);
          this.messageService.add({
            severity: 'error',
            summary: 'Erreur',
            detail: 'Impossible de charger les produits'
          });
        }
      });
  }

  private mapArticleToProductData(article: Article): ProductData {
    return {
      id: article.id,
      name: article.name,
      description: article.description || '',
      price: article.default_unit_price_ht || 0,
      unit: article.unit || 'unit',
      reference: '', // Le modèle Article n'a pas de référence
      taxRate: article.default_tva_rate || 20
    };
  }

  openNewProductDialog(): void {
    this.selectedProduct = null;
    this.productDialogVisible = true;
  }

  editProduct(product: ProductData): void {
    this.selectedProduct = { ...product };
    this.productDialogVisible = true;
  }

  confirmDeleteProduct(product: ProductData): void {
    this.confirmationService.confirm({
      message: `Êtes-vous sûr de vouloir supprimer le produit "${product.name}" ?`,
      header: 'Confirmation de suppression',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Supprimer',
      rejectLabel: 'Annuler',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => {
        this.deleteProduct(product);
      }
    });
  }

  deleteProduct(product: ProductData): void {
    if (!product.id) return;
    
    this.articleService.deleteArticle(product.id).subscribe({
      next: () => {
        this.products = this.products.filter(p => p.id !== product.id);
        this.messageService.add({
          severity: 'success',
          summary: 'Succès',
          detail: 'Produit supprimé avec succès'
        });
      },
      error: (error) => {
        console.error('Erreur lors de la suppression:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: 'Impossible de supprimer le produit'
        });
      }
    });
  }

  onSaveProduct(productData: ProductData): void {
    this.isSaving = true;
    
    if (productData.id) {
      // Mise à jour d'un produit existant
      this.articleService.updateArticle(productData.id, {
        name: productData.name,
        description: productData.description,
        default_unit_price_ht: productData.price,
        default_tva_rate: productData.taxRate,
        unit: productData.unit
      }).subscribe({
        next: (updatedArticle) => {
          const index = this.products.findIndex(p => p.id === productData.id);
          if (index !== -1) {
            this.products[index] = this.mapArticleToProductData(updatedArticle);
          }
          this.messageService.add({
            severity: 'success',
            summary: 'Succès',
            detail: 'Produit modifié avec succès'
          });
          this.isSaving = false;
          this.productDialogVisible = false;
        },
        error: (error) => {
          console.error('Erreur lors de la modification:', error);
          this.messageService.add({
            severity: 'error',
            summary: 'Erreur',
            detail: 'Impossible de modifier le produit'
          });
          this.isSaving = false;
        }
      });
    } else {
      // Création d'un nouveau produit
      this.articleService.createArticleForCurrentCompany({
        name: productData.name,
        description: productData.description,
        default_unit_price_ht: productData.price,
        default_tva_rate: productData.taxRate,
        unit: productData.unit
      }).subscribe({
        next: (newArticle) => {
          this.products.unshift(this.mapArticleToProductData(newArticle));
          this.messageService.add({
            severity: 'success',
            summary: 'Succès',
            detail: 'Produit créé avec succès'
          });
          this.isSaving = false;
          this.productDialogVisible = false;
        },
        error: (error) => {
          console.error('Erreur lors de la création:', error);
          this.messageService.add({
            severity: 'error',
            summary: 'Erreur',
            detail: 'Impossible de créer le produit'
          });
          this.isSaving = false;
        }
      });
    }
  }

  getUnitLabel(unit: string): string {
    return this.unitLabels[unit] || unit;
  }
}

