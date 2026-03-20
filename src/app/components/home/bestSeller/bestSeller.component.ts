import {ChangeDetectorRef, Component, OnInit} from '@angular/core';
import {NavigationEnd, Router} from '@angular/router';
import {Product} from '../../../model/Product';
import {ProductService} from '../../../services/product.service';
import {CartItemService} from '../../../services/cart.item.service';
import {FavoriteService} from '../../../services/favorite.service';
import {AuthService} from '../../../services/auth.service';
import {CommonModule} from '@angular/common';
import {filter} from 'rxjs/operators';

@Component({
  selector: 'app-best-seller',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './bestSeller.component.html',
  styleUrls: ['./bestSeller.component.css']
})
export class BestSellerComponent implements OnInit {

  bestSellers: Product[] = [];

  constructor(
    private productService: ProductService,
    private cartService: CartItemService,
    private favoriteService: FavoriteService,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
  }

  ngOnInit(): void {
    this.loadBestSellers();

    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.loadBestSellers();
    });
  }

  private loadBestSellers(): void {
    console.log('Loading BestSellers');
    this.productService.findAllPaged(0, 4).subscribe({
      next: (page) => {
        console.log('page:', page);
        console.log('content:', page.content);
        console.log('content length:', page.content.length);

        this.bestSellers = [...page.content];
        console.log('bestSellers after assignment:', this.bestSellers);
        console.log('bestSellers length:', this.bestSellers.length);

        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('error:', err);
      }
    });
  }

  getImage(imageName: string): string {
    return `http://localhost:8080/products/img/${imageName}`;
  }

  trackById(index: number, product: Product): number {
    return product.id;
  }

  addToCart(product: Product): void {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    this.cartService.addToCart(product.id, 1).subscribe({
      next: () => {
        console.log('Product added to cart:', product.name);
      },
      error: (error) => {
        console.error('Error adding to cart:', error);
      }
    });
  }

  addToFavorites(product: Product): void {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    this.favoriteService.addToFavorite(product.id).subscribe({
      next: () => {
        console.log('Product added to favorites:', product.name);
      },
      error: (error) => {
        console.error('Error adding to favorites:', error);
      }
    });
  }

  protected readonly console = console;
}
