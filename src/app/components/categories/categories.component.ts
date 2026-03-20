import {ChangeDetectorRef, Component, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {HeaderComponent} from '../header.component';
import {FooterComponent} from '../footer.component';
import {Category} from '../../model/Category';
import {Product} from '../../model/Product';
import {CategoryService} from '../../services/category.service';
import {ProductService} from '../../services/product.service';
import {CartItemService} from '../../services/cart.item.service';
import {FavoriteService} from '../../services/favorite.service';
import {OrderService} from '../../services/order.service';
import {AuthService} from '../../services/auth.service';
import {Router} from '@angular/router';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [CommonModule, HeaderComponent, FooterComponent],
  templateUrl: './categories.component.html',
  styleUrls: ['./categories.component.css']
})
export class CategoriesComponent implements OnInit {

  categories: Category[] = [];
  products: Product[] = [];
  selectedCategory: string | null = null;
  isLoading = false;
  isLoadingProducts = false;

  constructor(
    private categoryService: CategoryService,
    private productService: ProductService,
    private cartService: CartItemService,
    private favoriteService: FavoriteService,
    private orderService: OrderService,
    private authService: AuthService,
    protected router: Router,
    private cdr: ChangeDetectorRef
  ) {
  }

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.isLoading = true;
    this.cdr.detectChanges();

    this.categoryService.findAll(0, 50).subscribe({
      next: (categories: Category[]) => {
        this.categories = categories;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Failed to load categories:', err);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }


  onCategoryImageError(event: any): void {
    event.target.src = 'https://via.placeholder.com/60x60/6c757d/ffffff?text=CAT';
  }

  selectCategory(categoryName: string | null): void {
    this.selectedCategory = categoryName;
    this.loadProducts(categoryName);
  }

  loadProducts(categoryName: string | null): void {
    console.log('Loading products for category:', categoryName || 'All');
    this.isLoadingProducts = true;
    this.cdr.detectChanges();

    if (categoryName === null || categoryName === 'All') {
      this.productService.findAllPaged(0, 50).subscribe({
        next: (page) => {
          console.log('All products loaded:', page.content);
          this.products = page.content || [];
          this.isLoadingProducts = false;
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Error loading all products:', error);
          this.products = [];
          this.isLoadingProducts = false;
          this.cdr.detectChanges();
        }
      });
    } else {
      this.productService.findByCategory(categoryName, 0, 50).subscribe({
        next: (page) => {
          console.log(`Products for category "${categoryName}":`, page.content);
          this.products = page.content || [];
          this.isLoadingProducts = false;
          this.cdr.detectChanges();
        },
        error: (error: any) => {
          console.error(`Error loading products for category "${categoryName}":`, error);
          this.products = [];
          this.isLoadingProducts = false;
          this.cdr.detectChanges();
        }
      });
    }
  }

  addToCart(productId: number): void {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    console.log('Adding product to cart:', productId);
    this.cartService.addToCart(productId, 1).subscribe({
      next: () => {
        console.log('Product added to cart from categories');
      },
      error: (error) => {
        console.error('Error adding to cart from categories:', error);
      }
    });
  }

  addToFavorites(productId: number): void {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    console.log('Adding product to favorites:', productId);
    this.favoriteService.addToFavorite(productId).subscribe({
      next: () => {
        console.log('Product added to favorites from categories');
      },
      error: (error) => {
        console.error('Error adding to favorites from categories:', error);
      }
    });
  }

  orderNow(productId: number): void {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    const userStr = localStorage.getItem('user');
    if (!userStr) {
      this.router.navigate(['/login']);
      return;
    }

    const user = JSON.parse(userStr);
    const userId = user.id;

    const address = prompt('Please enter your delivery address:');
    if (!address || address.trim() === '') {
      alert('Delivery address is required!');
      return;
    }

    console.log('Creating direct order for product ID:', productId);
    console.log('User ID:', userId);
    console.log('Delivery address:', address);

    const orderRequest = {
      productId: productId,
      address: address.trim(),
      quantity: 1
    };

    this.orderService.save(orderRequest, userId).subscribe({
      next: (order: any) => {
        console.log('Order created successfully:', order);
        alert('Order placed successfully! You can view your orders in your account.');
        this.router.navigate(['/account']);
      },
      error: (error: any) => {
        console.error('Error creating order:', error);
        alert('Error placing order. Please try again.');
      }
    });
  }

  getImage(imageName: string): string {
    return `http://localhost:8080/products/img/${imageName}`;
  }

  protected readonly console = console;
}
