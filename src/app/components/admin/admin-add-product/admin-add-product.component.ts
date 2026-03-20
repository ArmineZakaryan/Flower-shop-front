import {Component, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {Router} from '@angular/router';
import {HeaderComponent} from '../../header.component';
import {FooterComponent} from '../../footer.component';
import {ProductService} from '../../../services/product.service';
import {CategoryService} from '../../../services/category.service';
import {AuthService} from '../../../services/auth.service';

@Component({
  selector: 'app-admin-add-product',
  standalone: true,
  imports: [CommonModule, FormsModule, HeaderComponent, FooterComponent],
  templateUrl: './admin-add-product.component.html',
  styleUrls: ['./admin-add-product.component.css']
})
export class AdminAddProductComponent implements OnInit {
  categories: any[] = [];
  loading = false;
  error: string | null = null;

  addForm = {
    name: '',
    description: '',
    price: 0,
    image: '',
    categoryId: ''
  };

  selectedImageFile: File | null = null;

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private authService: AuthService,
    private router: Router
  ) {
  }

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    console.log('Loading categories...');
    this.categoryService.findAll(0, 100).subscribe({
      next: (categories: any) => {
        console.log('Raw categories response:', categories);

        if (categories && typeof categories === 'object' && 'content' in categories && Array.isArray(categories.content)) {
          this.categories = categories.content;
          console.log('Extracted categories from content:', this.categories);
        } else if (Array.isArray(categories)) {
          this.categories = categories;
          console.log('Categories array directly:', this.categories);
        } else {
          console.warn('Unexpected categories response format, using empty array');
          this.categories = [];
        }
      },
      error: (err) => {
        console.error('Error loading categories:', err);
        this.categories = [];
      }
    });
  }

  onImageFileChange(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedImageFile = file;
      this.addForm.image = file.name;
    } else {
      this.selectedImageFile = null;
    }
  }

  addProduct(): void {
    if (!this.addForm.name || !this.addForm.description || !this.addForm.categoryId) {
      alert('Please fill in all required fields');
      return;
    }

    const currentUser = this.authService.getUser();
    if (!currentUser) {
      alert('You must be logged in to add products');
      return;
    }

    const formData = new FormData();
    formData.append('name', this.addForm.name);
    formData.append('description', this.addForm.description);
    formData.append('price', this.addForm.price.toString());
    formData.append('categoryId', this.addForm.categoryId.toString());

    if (this.selectedImageFile) {
      formData.append('image', this.selectedImageFile);
    } else {
      formData.append('image', this.addForm.image || '');
    }

    this.loading = true;
    this.error = null;

    console.log('Sending FormData add request');

    this.productService.create(formData).subscribe({
      next: (newProduct: any) => {
        console.log('Product added successfully:', newProduct);
        this.loading = false;
        alert('Product added successfully');
        this.router.navigate(['/admin/products']);
      },
      error: (err: any) => {
        console.error('Error adding product:', err);
        this.loading = false;
        this.error = 'Failed to add product: ' + (err.error?.message || 'Unknown error');
        alert('Failed to add product: ' + (err.error?.message || 'Unknown error'));
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/admin/products']);
  }
}
