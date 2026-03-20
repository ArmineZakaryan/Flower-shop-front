import {Injectable} from '@angular/core';
import {HttpClient, HttpParams} from '@angular/common/http';
import {Observable, of} from 'rxjs';
import {tap, catchError, map} from 'rxjs/operators';
import {Order} from '../model/Order';
import {SaveOrderRequest} from '../model/save-order-request.model';
import {Page} from '../model/Page';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private readonly apiUrl = 'http://localhost:8080/orders';

  constructor(private readonly http: HttpClient) {
  }

  findAllPaged(page: number, size: number): Observable<Page<Order>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<Page<Order>>(this.apiUrl, {params});
  }


  findByIdForUser(id: number): Observable<Order> {
    return this.http.get<Order>(`${this.apiUrl}/${id}`);
  }


  save(orderRequest: SaveOrderRequest, userId: number): Observable<Order> {
    console.log('📤 Creating order request:', orderRequest);
    console.log('👤 User ID:', userId);

    const url = `${this.apiUrl}`;
    console.log('🌐 Using endpoint:', url);
    console.log('📤 About to send HTTP POST request...');

    return this.http.post<Order>(url, orderRequest).pipe(
      tap(() => console.log('✅ Request sent successfully')),
      catchError(error => {
        console.error('❌ HTTP Error Details:', {
          url: error.url,
          status: error.status,
          statusText: error.statusText,
          message: error.message,
          error: error.error,
          headers: error.headers
        });
        throw error;
      })
    );
  }

  getOrdersByUser(userId: number, sort?: string): Observable<Order[]> {
    console.log('OrderService: Getting orders for user:', userId);

    let params = new HttpParams();
    if (sort) {
      params = params.set('sortBy', sort);
    }

    const normalize = (response: any): Order[] => {
      console.log('Normalizing response:', response);
      console.log('Response type:', typeof response);
      console.log('Is array:', Array.isArray(response));

      if (Array.isArray(response)) {
        console.log('Response is array, length:', response.length);
        return response as Order[];
      }

      if (response && Array.isArray(response.content)) {
        console.log('Response has content array, length:', response.content.length);
        return response.content as Order[];
      }

      if (response && Array.isArray(response.orders)) {
        console.log('✅ Response has orders array, length:', response.orders.length);
        return response.orders as Order[];
      }

      console.warn('Unexpected orders response shape, returning empty list:', response);
      return [] as Order[];
    };

    const urlBase = `${this.apiUrl}`;
    console.log('Fetching user orders from:', urlBase, 'with params:', params.toString());

    return this.http.get<any>(urlBase, { params }).pipe(
      map(normalize),
      tap(orders => console.log('Orders request successful via /orders with params, count:', orders.length)),
      catchError(errorBase => {
        console.error('Orders request failed for user:', userId, errorBase);
        return of([] as Order[]);
      })
    );
  }

  update(id: number, request: SaveOrderRequest): Observable<Order> {
    return this.http.put<Order>(`${this.apiUrl}/${id}`, request);
  }


  updateOrder(id: number, request: SaveOrderRequest): Observable<Order> {
    return this.update(id, request);
  }

  getAllOrders(page: number = 0, size: number = 50): Observable<Page<Order>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<Page<Order>>(`${this.apiUrl}/all`, { params });
  }
  cancelOrder(orderId: number, quantity?: number, address?: string): Observable<Order> {
   const requestBody = quantity || address ? { quantity, address } : {};
    return this.http.put<Order>(`${this.apiUrl}/${orderId}`, requestBody);
  }

  updateOrderStatus(orderId: number, status: string): Observable<Order> {
    const params = new HttpParams().set('status', status);
    return this.http.put<Order>(`${this.apiUrl}/${orderId}`, {}, { params });
  }
}
