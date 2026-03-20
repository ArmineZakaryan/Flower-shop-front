import {ChangeDetectorRef, Component, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {Router} from '@angular/router';
import {HeaderComponent} from '../../header.component';
import {FooterComponent} from '../../footer.component';
import {CategoryService} from '../../../services/category.service';
import {Category} from '../../../model/Category';
import {SaveCategoryRequest} from '../../../model/save-category-request.model';

@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [CommonModule, FormsModule, HeaderComponent, FooterComponent],
  templateUrl: './admin-categories.component.html',
  styleUrls: ['./admin-categories.component.css']
})
export class AdminCategoriesComponent implements OnInit {
  categories: Category[] = [];
  filteredCategories: Category[] = [];
  loading = true;
  error: string | null = null;
  searchTerm = '';
  currentPage = 0;
  pageSize = 20;
  totalElements = 0;

  selectedCategory: Category | null = null;
  isUpdating = false;
  isAdding = false;
  updateForm: any = {};
  addForm: any = {};

  constructor(
    private categoryService: CategoryService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
  }

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.loading = true;
    this.error = null;

    console.log('Loading categories...');

    this.categoryService.findAll(this.currentPage, this.pageSize).subscribe({
      next: (categories) => {
        console.log('Categories loaded:', categories);
        this.categories = categories;
        this.filteredCategories = [...this.categories];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading categories:', err);
        this.error = 'Failed to load categories: ' + (err.error?.message || 'Unknown error');
        this.categories = [];
        this.filteredCategories = [];
        this.loading = false;
      }
    });
  }

  onSearch(): void {
    if (!this.searchTerm.trim()) {
      this.filteredCategories = [...this.categories];
      return;
    }

    const searchLower = this.searchTerm.toLowerCase();
    this.filteredCategories = this.categories.filter(category =>
      (category.name && category.name.toLowerCase().includes(searchLower)) ||
      (category.id && category.id.toString().includes(searchLower))
    );
  }

  startAdd(): void {
    this.isAdding = true;
    this.addForm = {name: ''};
    this.isUpdating = false;
    this.selectedCategory = null;
  }

  cancelAdd(): void {
    this.isAdding = false;
    this.addForm = {name: ''};
    this.cdr.detectChanges();
  }

  addCategory(): void {
    if (!this.addForm.name || this.addForm.name.trim().length === 0) {
      alert('Please enter a category name');
      return;
    }

    const request: SaveCategoryRequest = {
      name: this.addForm.name.trim()
    };

    this.categoryService.save(request).subscribe({
      next: (newCategory: Category) => {
        console.log('Category created successfully:', newCategory);
        this.categories.unshift(newCategory);
        this.filteredCategories = [...this.categories];
        this.cancelAdd();
        this.cdr.detectChanges(); // Force UI update
        alert('Category added successfully!');
      },
      error: (err: any) => {
        console.error('Error creating category:', err);
        if (err.status === 409) {
          alert('Category with this name already exists');
        } else {
          alert('Failed to create category: ' + (err.error?.message || 'Unknown error'));
        }
      }
    });
  }

  startEdit(category: Category): void {
    this.selectedCategory = category;
    this.isUpdating = true;
    this.updateForm = {name: category.name};
    this.isAdding = false;
  }

  cancelUpdate(): void {
    this.selectedCategory = null;
    this.isUpdating = false;
    this.updateForm = {name: ''};
    this.cdr.detectChanges();
  }

  updateCategory(): void {
    if (!this.selectedCategory || !this.updateForm.name || this.updateForm.name.trim().length === 0) {
      alert('Please enter a category name');
      return;
    }

    const request: SaveCategoryRequest = {
      name: this.updateForm.name.trim()
    };

    this.categoryService.update(this.selectedCategory.id, request).subscribe({
      next: (updatedCategory: Category) => {
        console.log('Category updated successfully:', updatedCategory);
        const index = this.categories.findIndex(c => c.id === updatedCategory.id);
        if (index !== -1) {
          this.categories[index] = updatedCategory;
          this.filteredCategories = [...this.categories];
        }
        this.cancelUpdate();
        this.cdr.detectChanges();
        alert('Category updated successfully');
      },
      error: (err: any) => {
        console.error('Error updating category:', err);
        if (err.status === 409) {
          alert('Category with this name already exists');
        } else {
          alert('Failed to update category: ' + (err.error?.message || 'Unknown error'));
        }
      }
    });
  }

  deleteCategory(category: Category): void {
    if (!confirm(`Are you sure you want to delete category "${category.name}"?`)) {
      return;
    }

    this.categoryService.deleteById(category.id).subscribe({
      next: () => {
        console.log('Category deleted successfully');
        this.categories = this.categories.filter(c => c.id !== category.id);
        this.filteredCategories = [...this.categories];
        this.cdr.detectChanges(); // Force UI update
        alert('Category deleted successfully');
      },
      error: (err: any) => {
        console.error('Error deleting category:', err);
        console.error('Full error object:', JSON.stringify(err, null, 2));

        if (err.status === 400) {
          alert('Cannot delete category because it has products');
        } else if (err.status === 409) {
          alert('Cannot delete category because it has products');
        } else {
          alert('Failed to delete category. Status: ' + (err.status || 'Unknown') + ', Error: ' + (err.statusText || 'Unknown error'));
        }
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/admin']);
  }
}
