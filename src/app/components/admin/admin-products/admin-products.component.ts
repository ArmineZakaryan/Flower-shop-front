import {ChangeDetectorRef, Component, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {Router} from '@angular/router';
import {FormsModule} from '@angular/forms';
import {HeaderComponent} from '../../header.component';
import {FooterComponent} from '../../footer.component';
import {ProductService} from '../../../services/product.service';
import {CategoryService} from '../../../services/category.service';
import {AuthService} from '../../../services/auth.service';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, FormsModule, HeaderComponent, FooterComponent],
  templateUrl: './admin-products.component.html',
  styleUrls: ['./admin-products.component.css']
})
export class AdminProductsComponent implements OnInit {
  products: any[] = [];
  filteredProducts: any[] = [];
  categories: any[] = [];
  loading = true;
  error: string | null = null;
  searchTerm = '';
  selectedProduct: any = null;
  isUpdating = false;
  updateForm: any = {};
  selectedImageFile: File | null = null;

  isAdding = false;
  addForm: any = {};
  selectedAddImageFile: File | null = null;

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
  }

  ngOnInit(): void {
    this.loadProducts();
    this.loadCategories();
  }

  getImageUrl(imageName: string): string {
    return `http://localhost:8080/products/img/${imageName}`;
  }

  trackByProductId(index: number, product: any) {
    return product.id;
  }

  onImageFileChange(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedImageFile = file;
      this.updateForm.image = file.name;
    } else {
      this.selectedImageFile = null;
    }
  }

  loadProducts(): void {
    console.log('🔄 Loading products...');
    console.log('🌐 API URL:', 'http://localhost:8080/products');
    this.loading = true;
    this.error = null;

    this.productService.getAllProducts().subscribe({
      next: (response) => {
        console.log('Raw API response:', response);
        console.log('Response type:', typeof response);
        console.log('Response is array:', Array.isArray(response));
        console.log('Response keys:', response ? Object.keys(response) : 'null');

        if (response && response.content && Array.isArray(response.content)) {
          this.products = response.content;
          console.log('Extracted products from content:', this.products);
          console.log('Products length:', this.products.length);

          if (this.products.length > 0) {
            console.log('First product structure:', this.products[0]);
            console.log('First product keys:', Object.keys(this.products[0]));
          }
        } else if (Array.isArray(response)) {
          this.products = response;
          console.log('Products array directly:', this.products);
          console.log('Products length:', this.products.length);
        } else {
          console.warn('Unexpected response format, using empty array');
          this.products = [];
        }

        this.filterProducts();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading products:', err);
        console.error('Error status:', err.status);
        console.error('Error message:', err.message);
        console.error('Error URL:', err.url);
        console.error('Full error:', JSON.stringify(err, null, 2));
        this.error = 'Failed to load products: ' + (err.message || 'Unknown error');
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  loadCategories(): void {
    console.log('Loading categories...');
    this.categoryService.findAll(0, 100).subscribe({
      next: (categories: any) => {
        console.log('Raw categories response:', categories);
        console.log('Categories type:', typeof categories);
        console.log('Categories is array:', Array.isArray(categories));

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

        console.log('Final categories array:', this.categories);
        console.log('Categories length:', this.categories.length);
      },
      error: (err) => {
        console.error('Error loading categories:', err);
        this.categories = [];
      }
    });
  }

  filterProducts(): void {
    console.log('Filtering products with term:', this.searchTerm);
    console.log('Original products array:', this.products);
    console.log('Original products length:', this.products.length);

    if (!this.products || !Array.isArray(this.products)) {
      console.log('Products array is not valid, setting empty array');
      this.filteredProducts = [];
      return;
    }

    if (!this.searchTerm || this.searchTerm.trim() === '') {
      this.filteredProducts = [...this.products];
      console.log('No search term, using all products');
    } else {
      const term = this.searchTerm.toLowerCase().trim();
      console.log('Searching for term:', term);

      this.filteredProducts = this.products.filter(product => {
        const matches =
          product.name?.toLowerCase().includes(term) ||
          product.description?.toLowerCase().includes(term) ||
          product.category?.name?.toLowerCase().includes(term) ||
          product.price?.toString().includes(term);

        console.log(`Product ${product.name} matches:`, matches);
        return matches;
      });
    }

    console.log('Filtered products:', this.filteredProducts);
    console.log('Filtered products count:', this.filteredProducts.length);
  }

  onSearch(): void {
    this.filterProducts();
  }

  deleteProduct(productId: number): void {
    if (confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
      this.productService.delete(productId).subscribe({
        next: () => {
          console.log('Product deleted successfully, refreshing list...');
          alert('Product deleted successfully');

          this.loadProducts();
        },
        error: (err: any) => {
          alert('Failed to delete product: ' + (err.error?.message || 'Unknown error'));
          console.error('Error deleting product:', err);
        }
      });
    }
  }

  startUpdate(product: any): void {
    this.selectedProduct = {...product};
    this.isUpdating = true;

    this.updateForm = {
      name: product.name || '',
      description: product.description || '',
      price: product.price || 0,
      image: product.image || '',
      categoryId: product.category?.id || ''
    };

    console.log('🔍 Update form initialized:', this.updateForm);
  }

  cancelUpdate(): void {
    this.selectedProduct = null;
    this.isUpdating = false;
    this.updateForm = {};
    this.selectedImageFile = null;

    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  }

  updateProduct(): void {
    if (!this.selectedProduct) return;

    if (!this.updateForm.categoryId) {
      alert('Please select a category for the product');
      return;
    }

    const currentUser = this.authService.getUser();
    if (!currentUser) {
      alert('You must be logged in to update products');
      return;
    }

    const formData = new FormData();
    formData.append('name', this.updateForm.name);
    formData.append('description', this.updateForm.description);
    formData.append('price', this.updateForm.price.toString());
    formData.append('categoryId', this.updateForm.categoryId.toString());

    if (this.selectedImageFile) {
      formData.append('image', this.selectedImageFile);
    } else {
      formData.append('image', this.updateForm.image || '');
    }

    console.log('Sending FormData update request');

    this.productService.update(
      this.selectedProduct.id,
      formData
    ).subscribe({
      next: (updatedProduct: any) => {
        console.log('Product updated successfully:', updatedProduct);

        this.loadProducts();
        this.cancelUpdate();

        alert('Product updated successfully');
      },
      error: (err: any) => {
        console.error('Error updating product:', err);
        alert('Failed to update product: ' + (err.error?.message || 'Unknown error'));
      }
    });
  }

  startAdd(): void {
    this.isAdding = true;
    this.isUpdating = false;
    this.selectedProduct = null;

    this.addForm = {
      name: '',
      description: '',
      price: 0,
      image: '',
      categoryId: ''
    };

    this.selectedAddImageFile = null;

    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  }

  onAddImageFileChange(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedAddImageFile = file;
      this.addForm.image = file.name;
    } else {
      this.selectedAddImageFile = null;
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

    if (this.selectedAddImageFile) {
      formData.append('image', this.selectedAddImageFile);
    } else {
      formData.append('image', this.addForm.image || '');
    }

    console.log('Sending FormData add request');

    this.productService.create(formData).subscribe({
      next: (newProduct: any) => {
        console.log('Product added successfully:', newProduct);

        this.loadProducts();
        this.cancelAdd();

        alert('Product added successfully');
      },
      error: (err: any) => {
        console.error('Error adding product:', err);
        alert('Failed to add product: ' + (err.error?.message || 'Unknown error'));
      }
    });
  }

  cancelAdd(): void {
    this.isAdding = false;
    this.addForm = {};
    this.selectedAddImageFile = null;

    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  }

  goBack(): void {
    this.router.navigate(['/admin']);
  }
}
