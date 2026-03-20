import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable, tap} from 'rxjs';
import {Cart} from '../model/Cart';
import {Product} from '../model/Product';
import {SaveCartItemRequest} from '../model/save-cart-item-request.model';
import {AuthService} from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class CartItemService {

  private readonly apiUrl = 'http://localhost:8080/cart-items';
  private readonly productUrl = 'http://localhost:8080/products';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {
  }

  getMyCart(sort?: string): Observable<Cart[]> {
    return this.http.get<Cart[]>(this.apiUrl, {
      params: sort ? {sort} : {}
    });
  }

  getProductById(productId: number): Observable<Product> {
    return this.http.get<Product>(`${this.productUrl}/${productId}`);
  }

  addToCart(productId: number, quantity: number = 1): Observable<Cart> {
    const request: SaveCartItemRequest = {
      productId: productId
    };
    return this.http.post<Cart>(this.apiUrl, request);
  }

  remove(cartItemId: number): Observable<void> {
    console.log('CartItemService: Removing cart item:', cartItemId);

    const token = this.authService.getToken();
    const user = this.authService.getUser();
    console.log('CartItemService: JWT Token exists:', !!token);
    console.log('CartItemService: User exists:', !!user);
    if (token) {
      console.log('CartItemService: JWT Token (first 20 chars):', token.substring(0, 20) + '...');
    }
    if (user) {
      console.log('👤 CartItemService: User ID:', user.id);
    }

    const url = `${this.apiUrl}/${cartItemId}`;
    console.log('CartItemService: DELETE URL:', url);
    console.log('CartItemService: Full request details:', {
      method: 'DELETE',
      url: url,
      hasToken: !!token,
      userId: user?.id
    });

    return this.http.delete<void>(url).pipe(
      tap({
        next: () => {
          console.log('CartItemService: Delete request successful');
          console.log('CartItemService: Cart item', cartItemId, 'removed');
        },
        error: (error: any) => {
          console.error('CartItemService: Delete request failed:', error);
          console.error('CartItemService: Error status:', error.status);
          console.error('CartItemService: Error status text:', error.statusText);
          console.error('CartItemService: Error URL:', error.url);
          console.error('CartItemService: Error details:', error.error);
          console.error('CartItemService: Full error object:', {
            status: error.status,
            statusText: error.statusText,
            url: error.url,
            message: error.message,
            error: error.error
          });
        }
      })
    );
  }
}
