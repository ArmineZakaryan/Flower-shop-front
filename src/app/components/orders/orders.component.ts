import {ChangeDetectorRef, Component, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {Router} from '@angular/router';
import {HeaderComponent} from '../header.component';
import {FooterComponent} from '../footer.component';
import {OrderService} from '../../services/order.service';
import {AuthService} from '../../services/auth.service';
import {SaveOrderRequest} from '../../model/save-order-request.model';
import {Order} from '../../model/Order';
import {Status} from '../../model/enums/status.enum';
import {Product} from '../../model/Product';
import {Category} from '../../model/Category';
import {ProductService} from '../../services/product.service';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, FormsModule, HeaderComponent, FooterComponent],
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.css']
})
export class OrdersComponent implements OnInit {
  orders: Order[] = [];
  isLoading = true;
  currentUser: any;
  hasApiError = false;
  apiErrorMessage = '';

  isUpdating = false;
  selectedOrder: Order | null = null;
  updateForm: SaveOrderRequest = {
    productId: 0,
    address: '',
    quantity: 1
  };

  availableProducts: Product[] = [];
  isLoadingProducts = false;

  constructor(
    private orderService: OrderService,
    private authService: AuthService,
    private productService: ProductService,
    protected router: Router,
    private cdr: ChangeDetectorRef
  ) {
  }

  ngOnInit(): void {
    this.currentUser = this.authService.getUser();
    console.log('Current user:', this.currentUser);

    if (!this.currentUser) {
      console.log('No user found, redirecting to login');
      this.router.navigate(['/login']);
      return;
    }

    console.log('User found, loading orders for user ID:', this.currentUser.id);
    this.loadOrders();
    this.loadProducts();
  }

  loadProducts(): void {
    this.isLoadingProducts = true;
    this.productService.getAllProducts().subscribe({
      next: (response) => {
        console.log('Products received:', response);

        if (Array.isArray(response)) {
          this.availableProducts = response;
        } else if (response && Array.isArray(response.content)) {
          this.availableProducts = response.content;
        } else if (response && Array.isArray(response.products)) {
          this.availableProducts = response.products;
        } else {
          this.availableProducts = [];
        }

        this.isLoadingProducts = false;
        console.log('Products loaded successfully:', this.availableProducts.length, 'products');
      },
      error: (error) => {
        console.error('Error loading products:', error);
        this.availableProducts = [];
        this.isLoadingProducts = false;
      }
    });
  }

  loadOrders(): void {
    if (!this.currentUser?.id) {
      console.log('No user ID found');
      return;
    }

    console.log('Loading orders for user ID:', this.currentUser.id);

    this.orderService.getOrdersByUser(this.currentUser.id).subscribe({
      next: (orders) => {
        console.log('Orders received:', orders);
        console.log('Orders length:', orders?.length);
        console.log('First order details:', orders?.[0]);

        this.orders = orders || [];
        this.isLoading = false;
        this.hasApiError = false;

        console.log('Orders loaded successfully:', this.orders.length, 'orders');

        if (this.orders.length === 0) {
          console.log('No orders found - user may not have any orders yet');
        }
      },
      error: (error) => {
        console.error('Error loading orders:', error);
        console.error('Error status:', error?.status);
        console.error('Error message:', error?.message);
        this.isLoading = false;
        this.hasApiError = true;
        this.apiErrorMessage = `Failed to load orders (${error?.status || 'Network Error'})`;
      }
    });
  }

  canUpdateOrder(order: Order): boolean {
    if (order.status !== 'NEW') {
      return false;
    }

    const orderDate = new Date(order.orderDate);
    const now = new Date();
    const minutesSinceOrder = (now.getTime() - orderDate.getTime()) / (1000 * 60);

    return minutesSinceOrder <= 10;
  }

  startUpdate(order: Order): void {
    this.selectedOrder = order;
    this.isUpdating = true;
    this.updateForm = {
      productId: order.product.id,
      address: order.address,
      quantity: order.quantity
    };
    this.cdr.detectChanges();
  }

  cancelUpdate(): void {
    this.selectedOrder = null;
    this.isUpdating = false;
    this.updateForm = {
      productId: 0,
      address: '',
      quantity: 1
    };
    this.cdr.detectChanges();
  }

  updateOrder(): void {
    if (!this.selectedOrder || !this.updateForm.address || this.updateForm.quantity <= 0 || this.updateForm.productId <= 0) {
      alert('Please provide valid product, address, and quantity');
      return;
    }

    this.orderService.updateOrder(this.selectedOrder.id, this.updateForm).subscribe({
      next: (updatedOrder: Order) => {
        console.log('Order updated successfully:', updatedOrder);

        const index = this.orders.findIndex(o => o.id === updatedOrder.id);
        if (index !== -1) {
          this.orders[index] = updatedOrder;
        }

        this.cancelUpdate();
        this.cdr.detectChanges();
        alert('Order updated successfully');
      },
      error: (err: any) => {
        console.error('Error updating order:', err);

        if (err.status === 403) {
          if (err.error?.message?.includes('10 minutes')) {
            alert('You cannot update an order after 10 minutes of placing it');
          } else if (err.error?.message?.includes('already')) {
            alert('You cannot update an order that is already being processed');
          } else {
            alert('You are not allowed to update this order');
          }
        } else if (err.status === 400) {
          if (err.error?.message?.includes('Quantity')) {
            alert('Quantity must be greater than 0');
          } else {
            alert('Invalid request: ' + (err.error?.message || 'Unknown error'));
          }
        } else {
          alert('Failed to update order: ' + (err.error?.message || err.message || 'Unknown error'));
        }
      }
    });
  }

  getSelectedProduct(): Product | undefined {
    return this.availableProducts.find(p => p.id === this.updateForm.productId);
  }

  calculateNewTotal(): number {
    const product = this.getSelectedProduct();
    if (!product) return 0;
    return product.price * this.updateForm.quantity;
  }

  goBack(): void {
    this.router.navigate(['/account']);
  }

  refreshOrders(): void {
    this.isLoading = true;
    this.loadOrders();
  }

  calculateOrderTotal(order: Order): number {
    return order.price || 0;
  }

  getTimeRemaining(order: Order): string {
    if (order.status !== 'NEW') {
      return '';
    }

    const orderDate = new Date(order.orderDate);
    const now = new Date();
    const minutesSinceOrder = (now.getTime() - orderDate.getTime()) / (1000 * 60);
    const minutesRemaining = Math.max(0, 10 - minutesSinceOrder);

    if (minutesRemaining <= 0) {
      return 'Update period expired';
    }

    return `${Math.floor(minutesRemaining)} minutes remaining to update`;
  }

  loadTestData(): void {
    console.log('Loading test order data...');

    const testCategory: Category = {
      id: 1,
      name: 'Flowers'
    };

    this.orders = [
      {
        id: 1001,
        userId: this.currentUser?.id || 1,
        price: 89.97,
        status: 'NEW' as Status,
        orderDate: new Date(Date.now() - 5 * 60000).toISOString(), // 5 minutes ago
        product: {
          id: 1,
          name: 'Beautiful Rose Bouquet',
          price: 29.99,
          description: 'A beautiful bouquet of fresh red roses',
          image: 'rose.jpg',
          category: testCategory
        },
        address: '123 Test Street, Test City, TC 12345',
        quantity: 3
      },
      {
        id: 1002,
        userId: this.currentUser?.id || 1,
        price: 45.50,
        status: 'DELIVERED' as Status,
        orderDate: new Date('2026-03-08T14:15:00').toISOString(),
        product: {
          id: 2,
          name: 'Elegant Lily Arrangement',
          price: 45.50,
          description: 'An elegant arrangement of white lilies',
          image: 'lily.jpg',
          category: testCategory
        },
        address: '456 Sample Avenue, Sample Town, ST 67890',
        quantity: 1
      }
    ];

    this.isLoading = false;
    this.hasApiError = false;

    console.log('Test data loaded:', this.orders.length, 'orders');
    console.log('Sample orders:', this.orders);
  }
}
