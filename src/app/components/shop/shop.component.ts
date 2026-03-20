import {ChangeDetectorRef, Component, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {Router} from '@angular/router';
import {HeaderComponent} from '../header.component';
import {FooterComponent} from '../footer.component';
import {Product} from '../../model/Product';
import {ProductService} from '../../services/product.service';
import {CartItemService} from '../../services/cart.item.service';
import {FavoriteService} from '../../services/favorite.service';
import {OrderService} from '../../services/order.service';
import {AuthService} from '../../services/auth.service';

@Component({
  selector: 'app-shop',
  standalone: true,
  imports: [CommonModule, HeaderComponent, FooterComponent],
  templateUrl: './shop.component.html',
  styleUrls: ['./shop.component.css']
})
export class ShopComponent implements OnInit {

  products: Product[] = [];
  filteredProducts: Product[] = [];

  isLoading = false;
  currentPage = 0;
  pageSize = 12;

  constructor(
    private productService: ProductService,
    private cartService: CartItemService,
    private favoriteService: FavoriteService,
    private orderService: OrderService,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
  }

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.isLoading = true;
    this.cdr.detectChanges();

    this.productService.findAllPaged(this.currentPage, this.pageSize)
      .subscribe({
        next: (page) => {
          this.products = page?.content ?? [];
          console.log('All products loaded:', this.products);
          console.log('Products count:', this.products.length);

          this.filteredProducts = [...this.products];
          console.log('Filtered products (all):', this.filteredProducts);

          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Failed to load products:', err);
          this.products = [];
          this.filteredProducts = [];
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      });
  }

  getImage(imageName: string): string {
    return `http://localhost:8080/products/img/${imageName}`;
  }

  addToCart(productId: number, quantity: number = 1): void {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    this.cartService.addToCart(productId, quantity).subscribe({
      next: (response) => {
        console.log('Product added to cart:', response);
      },
      error: (error) => {
        console.error('Error adding to cart:', error);
      }
    });
  }

  addToFavorite(productId: number): void {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    this.favoriteService.addToFavorite(productId).subscribe({
      next: (response) => {
        console.log('Product added to favorites:', response);
      },
      error: (error) => {
        console.error('Error adding to favorites:', error);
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
      next: (order) => {
        console.log('Order created successfully:', order);
        alert('Order placed successfully! You can view your orders in your account.');
        this.router.navigate(['/account']);
      },
      error: (error) => {
        console.error('Error creating order:', error);
        alert('Error placing order. Please try again.');
      }
    });
  }

  protected readonly console = console;
}
