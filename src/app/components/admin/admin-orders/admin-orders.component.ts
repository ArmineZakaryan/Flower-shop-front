import {ChangeDetectorRef, Component, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {Router} from '@angular/router';
import {HeaderComponent} from '../../header.component';
import {FooterComponent} from '../../footer.component';
import {OrderService} from '../../../services/order.service';
import {Order} from '../../../model/Order';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, FormsModule, HeaderComponent, FooterComponent],
  templateUrl: './admin-orders.component.html',
  styleUrls: ['./admin-orders.component.css']
})
export class AdminOrdersComponent implements OnInit {
  orders: Order[] = [];
  filteredOrders: Order[] = [];
  loading = true;
  error: string | null = null;
  searchTerm = '';
  currentPage = 0;
  pageSize = 20;
  totalElements = 0;

  constructor(
    private orderService: OrderService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
  }

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.loading = true;
    this.error = null;

    console.log('Loading admin orders...');

    this.orderService.getAllOrders(this.currentPage, this.pageSize).subscribe({
      next: (response: any) => {
        console.log('Orders response:', response);

        if (response && typeof response === 'object' && 'content' in response && Array.isArray(response.content)) {
          this.orders = response.content;
          this.totalElements = response.totalElements || 0;
        } else if (Array.isArray(response)) {
          this.orders = response;
          this.totalElements = response.length;
        } else {
          console.warn('Unexpected orders response format, using empty array');
          this.orders = [];
          this.totalElements = 0;
        }

        this.filteredOrders = [...this.orders];
        this.loading = false;

        console.log('Loaded orders:', this.orders.length);
        console.log('Total elements:', this.totalElements);

        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading orders:', err);
        this.error = 'Failed to load orders: ' + (err.error?.message || 'Unknown error');
        this.orders = [];
        this.filteredOrders = [];
        this.loading = false;
      }
    });
  }

  onSearch(): void {
    if (!this.searchTerm.trim()) {
      this.filteredOrders = [...this.orders];
      return;
    }

    const searchLower = this.searchTerm.toLowerCase();
    this.filteredOrders = this.orders.filter(order =>
      (order.user?.name && order.user.name.toLowerCase().includes(searchLower)) ||
      (order.user?.email && order.user.email.toLowerCase().includes(searchLower)) ||
      (order.status && order.status.toLowerCase().includes(searchLower)) ||
      (order.id && order.id.toString().includes(searchLower)) ||
      (this.getProductName(order).toLowerCase().includes(searchLower)) ||
      (order.userId && order.userId.toString().includes(searchLower))
    );
  }

  getOrderTotal(order: Order): number {
    return order.price || 0;
  }

  getTotalQuantity(order: Order): number {
    if (order.quantity) {
      return order.quantity;
    }

    const anyOrder: any = order as any;

    if (Array.isArray(anyOrder.orderItems) && anyOrder.orderItems.length > 0) {
      const withQuantity = anyOrder.orderItems.some((item: any) => typeof item.quantity === 'number');
      if (withQuantity) {
        return anyOrder.orderItems.reduce(
          (sum: number, item: any) => sum + (item.quantity || 0),
          0
        );
      }
      return anyOrder.orderItems.length;
    }

    return 0;
  }

  getProductName(order: Order): string {
    const anyOrder: any = order as any;

    if (order.product?.name) {
      return order.product.name;
    }

    if (typeof anyOrder.productName === 'string' && anyOrder.productName.trim().length > 0) {
      return anyOrder.productName;
    }

    if (Array.isArray(anyOrder.orderItems) && anyOrder.orderItems.length > 0) {
      const firstItem = anyOrder.orderItems[0];
      if (firstItem?.product?.name) {
        return firstItem.product.name;
      }
      if (typeof firstItem?.productName === 'string' && firstItem.productName.trim().length > 0) {
        return firstItem.productName;
      }
    }

    return 'Unknown product';
  }

  getProductImage(order: Order): string {
    const anyOrder: any = order as any;

    if (order.product?.image) {
      return order.product.image;
    }

    if (typeof anyOrder.productImage === 'string' && anyOrder.productImage.trim().length > 0) {
      return anyOrder.productImage;
    }

    if (Array.isArray(anyOrder.orderItems) && anyOrder.orderItems.length > 0) {
      const firstItem = anyOrder.orderItems[0];
      if (firstItem?.product?.image) {
        return firstItem.product.image;
      }
      if (typeof firstItem?.productImage === 'string' && firstItem.productImage.trim().length > 0) {
        return firstItem.productImage;
      }
    }

    return '';
  }

  getStatusBadgeClass(status: string): string {
    switch (status?.toLowerCase()) {
      case 'new':
        return 'bg-primary';
      case 'processing':
        return 'bg-warning';
      case 'shipped':
        return 'bg-info';
      case 'delivered':
        return 'bg-success';
      case 'cancelled':
        return 'bg-danger';
      default:
        return 'bg-secondary';
    }
  }

  goBack(): void {
    this.router.navigate(['/admin']);
  }
}
