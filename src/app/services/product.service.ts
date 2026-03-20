import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product } from '../model/Product';
import { SaveProductRequest } from '../model/save-product-request.model';
import { Page } from '../model/Page';

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private readonly apiUrl = 'http://localhost:8080/products';

  constructor(private readonly http: HttpClient) {}

  getAllProducts(): Observable<any> {
    return this.http.get<any>(this.apiUrl);
  }

  findAllPaged(page: number, size: number): Observable<Page<Product>> {
    return this.http.get<Page<Product>>(this.apiUrl, {
      params: {
        page: page.toString(),
        size: size.toString()
      }
    });
  }

  findByCategory(categoryName: string, page: number = 0, size: number = 50): Observable<Page<Product>> {
    console.log(' Fetching products by category (paged):', categoryName, 'page:', page, 'size:', size);
    return this.http.get<Page<Product>>(`${this.apiUrl}/by-category`, {
      params: {
        category: categoryName,
        page: page.toString(),
        size: size.toString()
      }
    });
  }

  findById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/${id}`);
  }

  getProductByName(name: string): Observable<Product> {
    console.log(' Fetching product by name:', name);
    return this.http.get<Product>(`${this.apiUrl}/by-name/${name}`);
  }

  save(request: SaveProductRequest, userId: number, image?: File): Observable<Product> {

    const formData = new FormData();

    formData.append('name', request.name);
    formData.append('description', request.description);
    formData.append('price', request.price.toString());
    formData.append('categoryId', request.categoryId.toString());

    if (image) {
      formData.append('image', image);
    }

    return this.http.post<Product>(`${this.apiUrl}/${userId}`, formData);
  }

  create(formData: FormData): Observable<Product> {
    return this.http.post<Product>(this.apiUrl, formData);
  }

  update(productId: number, formData: FormData): Observable<Product> {
    return this.http.put<Product>(`${this.apiUrl}/${productId}`, formData);
  }

  delete(productId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${productId}`);
  }

  getImage(imageName: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/image/${imageName}`, { responseType: 'blob' });
  }
}
