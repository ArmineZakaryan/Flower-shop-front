import {ChangeDetectorRef, Component, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {HeaderComponent} from '../header.component';
import {FooterComponent} from '../footer.component';
import {FavoriteService} from '../../services/favorite.service';
import {CartItemService} from '../../services/cart.item.service';
import {AuthService} from '../../services/auth.service';
import {Router} from '@angular/router';


@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [CommonModule, HeaderComponent, FooterComponent],
  templateUrl: './favorites.component.html',
  styleUrls: ['./favorites.component.css']
})
export class FavoritesComponent implements OnInit {

  favoriteItems: any[] = [];
  isLoading = false;

  constructor(
    private favoriteService: FavoriteService,
    private cartService: CartItemService,
    private authService: AuthService,
    protected router: Router,
    private cdr: ChangeDetectorRef
  ) {
  }

  ngOnInit(): void {
    this.loadFavoriteItems();

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        console.log('User returned to favorites tab, refreshing...');
        this.loadFavoriteItems();
      }
    });

    setInterval(() => {
      if (!document.hidden) {
        console.log('Auto-refreshing favorites...');
        this.loadFavoriteItems();
      }
    }, 30000);
  }

  loadFavoriteItems(): void {
    console.log('Loading favorite items...');
    this.isLoading = true;
    this.cdr.detectChanges();

    const user = this.authService.getUser();
    console.log('👤 Loading favorites for user:', user);

    this.favoriteService.getMyFavorites().subscribe({
      next: (items: any[]) => {
        console.log('Raw favorite items from backend:', items);

        this.favoriteItems = items.map(item => {
          console.log('Processing favorite item:', item);

          const product = {
            id: item.productId,
            name: item.productName,
            description: item.productDescription,
            price: item.productPrice,
            image: item.productImage
          };

          console.log('Created product object:', product);

          return {
            id: item.id,
            product: product,
            userId: item.userId
          };
        });

        console.log('Final favorite items with products:', this.favoriteItems);

        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading favorite items:', error);
        this.favoriteItems = [];
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  removeFromFavorites(productId: number): void {
    console.log('Removing from favorites:', productId);

    const user = this.authService.getUser();
    console.log('Current user:', user);

    const token = this.authService.getToken();
    console.log('JWT Token exists:', !!token);

    this.favoriteService.removeFavorite(productId).subscribe({
      next: () => {
        console.log('Favorite item removed successfully');
        this.loadFavoriteItems();
      },
      error: (error) => {
        console.error('Error removing from favorites:', error);
        console.error('Error details:', {
          status: error.status,
          statusText: error.statusText,
          message: error.message,
          error: error.error
        });

        if (error.status === 404) {
          alert('Favorite item not found. It may have been already removed.');
        } else if (error.status === 403) {
          alert('You do not have permission to remove this item.');
        } else {
          alert('Error removing item from favorites. Please try again.');
        }
      }
    });
  }

  refreshFavorites(): void {
    console.log('Manually refreshing favorites...');
    this.loadFavoriteItems();
  }

  debugFavorites(): void {
    console.log('Debugging favorites ownership...');

    const user = this.authService.getUser();
    console.log('Current user:', user);

    if (user) {
      console.log('User ID:', user.id);
      console.log('User Email:', user.email);
    }

    console.log('Favorite items:', this.favoriteItems);
    this.favoriteItems.forEach((item, index) => {
      console.log(`Favorite item ${index + 1}:`, {
        id: item.id,
        productId: item.product?.id,
        productName: item.product?.name,
        quantity: 1
      });
    });

    const token = this.authService.getToken();
    console.log('JWT Token exists:', !!token);
    if (token) {
      console.log('JWT Token (first 50 chars):', token.substring(0, 50) + '...');
    }
  }

  forceRefreshFavorites(): void {
    console.log('Force refreshing favorites cache...');

    this.favoriteItems = [];
    this.cdr.detectChanges();

    this.loadFavoriteItems();

    setTimeout(() => {
      alert('Favorites refreshed! Please try removing item again.');
    }, 500);
  }

  addToCart(productId: number): void {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    this.cartService.addToCart(productId, 1).subscribe({
      next: (response) => {
        console.log('Product added to cart:', response);
      },
      error: (error) => {
        console.error('Error adding to cart:', error);
      }
    });
  }

  getImage(imageName: string): string {
    return `http://localhost:8080/products/img/${imageName}`;
  }
}
