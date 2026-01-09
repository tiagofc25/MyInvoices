import { Component, EventEmitter, Input, Output, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { TextareaModule } from 'primeng/textarea';
import { SelectModule } from 'primeng/select';

export interface ProductData {
  id?: number;
  name: string;
  description: string;
  price: number;
  unit: string;
  reference: string;
  taxRate: number;
}

export interface ProductUnit {
  label: string;
  value: string;
}

@Component({
  selector: 'app-product-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    InputNumberModule,
    TextareaModule,
    SelectModule
  ],
  templateUrl: './product-dialog.component.html',
  styleUrl: './product-dialog.component.css'
})
export class ProductDialogComponent implements OnChanges {
  @Input() visible = false;
  @Input() product: ProductData | null = null;
  @Input() isSaving = false;

  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() save = new EventEmitter<ProductData>();

  productForm: FormGroup;

  units: ProductUnit[] = [
    { label: 'Unité', value: 'unit' },
    { label: 'Heure', value: 'hour' },
    { label: 'Jour', value: 'day' },
    { label: 'Mois', value: 'month' },
    { label: 'Forfait', value: 'package' },
    { label: 'Kg', value: 'kg' },
    { label: 'Litre', value: 'liter' },
    { label: 'Mètre', value: 'meter' }
  ];

  taxRates = [
    { label: '0%', value: 0 },
    { label: '5.5%', value: 5.5 },
    { label: '10%', value: 10 },
    { label: '20%', value: 20 }
  ];

  get isEditMode(): boolean {
    return !!this.product?.id;
  }

  constructor(private fb: FormBuilder) {
    this.productForm = this.fb.group({
      name: ['', Validators.required],
      reference: [''],
      description: [''],
      price: [null, [Validators.required, Validators.min(0)]],
      unit: ['unit'],
      taxRate: [20]
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['visible'] && this.visible) {
      if (this.product) {
        this.productForm.patchValue({
          name: this.product.name,
          reference: this.product.reference,
          description: this.product.description,
          price: this.product.price,
          unit: this.product.unit,
          taxRate: this.product.taxRate
        });
      } else {
        this.productForm.reset({
          unit: 'unit',
          taxRate: 20
        });
      }
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.productForm.get(fieldName);
    return field ? field.invalid && (field.dirty || field.touched) : false;
  }

  onSave(): void {
    if (this.productForm.valid) {
      const formValue = this.productForm.value;
      const productData: ProductData = {
        ...formValue,
        id: this.product?.id
      };
      this.save.emit(productData);
    }
  }

  onCancel(): void {
    this.visible = false;
    this.visibleChange.emit(false);
    this.productForm.reset({
      unit: 'unit',
      taxRate: 20
    });
  }
}
