import {ChangeDetectorRef, Component, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {Router} from '@angular/router';
import {HeaderComponent} from '../header.component';
import {FooterComponent} from '../footer.component';
import {AuthService} from '../../services/auth.service';
import {UserService} from '../../services/user.service';
import {OrderService} from '../../services/order.service';
import {SaveOrderRequest} from '../../model/save-order-request.model';
import {Order} from '../../model/Order';
import {Product} from '../../model/Product';
import {ProductService} from '../../services/product.service';

@Component({
  selector: 'app-user-account',
  standalone: true,
  imports: [CommonModule, FormsModule, HeaderComponent, FooterComponent],
  templateUrl: './user-account.component.html',
  styleUrls: ['./user-account.component.css']
})
export class UserAccountComponent implements OnInit {

  userData: any = null;
  editUserData: any = {};
  orders: any[] = [];
  isLoading = false;
  showSettings = false;
  showOrdersSection = false;
  userKeys: string[] = [];

  isUpdating = false;
  selectedOrder: Order | null = null;
  updateForm: SaveOrderRequest = {
    productId: 0,
    address: '',
    quantity: 1
  };

  availableProducts: Product[] = [];
  isLoadingProducts = false;

  showProductDropdown = false;

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private orderService: OrderService,
    private productService: ProductService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
  }

  ngOnInit(): void {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    console.log('UserAccount: Component initializing...');

    this.loadUserData();
    this.loadProducts();

    setTimeout(() => {
      console.log('UserAccount: Loading orders after delay...');
      this.loadOrders();
    }, 100);
  }

  loadProducts(): void {
    this.isLoadingProducts = true;
    console.log('Loading products from backend...');

    this.productService.getAllProducts().subscribe({
      next: (response) => {
        console.log('Products received:', response);
        console.log('Response type:', typeof response);
        console.log('Response structure:', JSON.stringify(response, null, 2));

        if (Array.isArray(response)) {
          this.availableProducts = response;
          console.log('Products loaded as array:', this.availableProducts.length);
        } else if (response && response.content && Array.isArray(response.content)) {
          this.availableProducts = response.content;
          console.log('Products loaded from paginated response:', this.availableProducts.length);
        } else if (response && response.products && Array.isArray(response.products)) {
          this.availableProducts = response.products;
          console.log('Products loaded from products property:', this.availableProducts.length);
        } else {
          console.warn('Unexpected response format:', response);
          this.availableProducts = [];
        }

        this.isLoadingProducts = false;
        console.log('Products loading completed');
      },
      error: (error) => {
        console.error('Error loading products:', error);
        this.availableProducts = [];
        this.isLoadingProducts = false;
      }
    });
  }


  loadUserData(): void {
    const user = this.authService.getUser();

    if (!user) {
      this.router.navigate(['/login']);
      return;
    }

    console.log('User data loaded:', user);
    console.log('User data keys:', Object.keys(user));
    console.log('User email:', user.email);
    console.log('User email field exists:', 'email' in user);

    this.userData = user;
    this.editUserData = {...user};
    this.userKeys = Object.keys(user);

    console.log('editUserData after load:', this.editUserData);
    console.log('editUserData.email:', this.editUserData.email);
  }


  loadOrders(): void {
    console.log('loadOrders called, userData.id:', this.userData?.id);

    if (!this.userData?.id) {
      console.log('userData.id not found, retrying...');
      setTimeout(() => {
        console.log('Retrying loadOrders...');
        this.loadOrders();
      }, 500);
      return;
    }

    console.log('Loading orders for user ID:', this.userData.id);
    this.isLoading = true;

    this.orderService.getOrdersByUser(this.userData.id).subscribe({
      next: (orders: any[]) => {
        console.log('Orders received:', orders);
        console.log('Orders structure:', JSON.stringify(orders, null, 2));

        if (!Array.isArray(orders)) {
          this.orders = [];
          this.isLoading = false;
          return;
        }

        this.orders = orders.map(order => {
          const processedOrder = {
            ...order,
            imageUrl: order.product?.image
              ? `http://localhost:8080/products/img/${order.product.image}`
              : 'assets/images/placeholder.jpg'
          };

          console.log('Order ID:', order.id);
          console.log('Product image:', order.product?.image);
          console.log('Image URL:', processedOrder.imageUrl);

          return processedOrder;
        });

        console.log('Orders processed:', this.orders.length);
        console.log('Sample order:', JSON.stringify(this.orders[0], null, 2));
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading orders:', error);
        this.isLoading = false;
      }
    });
  }

  refreshOrders(): void {
    this.loadOrders();
  }


  updateProfile(): void {
    if (!this.userData?.id) return;

    this.userService.updateUser(this.userData.id, this.editUserData).subscribe({
      next: (updatedUser) => {
        if (!updatedUser.email && this.editUserData.email) {
          updatedUser.email = this.editUserData.email;
        }

        this.authService.setUser(updatedUser);
        this.userData = updatedUser;
        this.editUserData = {...updatedUser};

        alert('Profile updated successfully!');
      },
      error: (error) => {
        console.error('Error updating profile:', error);
        alert('Error updating profile');
      }
    });
  }

  confirmDeleteAccount(): void {
    if (confirm('Are you sure you want to delete your account?')) {
      this.deleteAccount();
    }
  }

  deleteAccount(): void {
    if (!this.userData?.id) return;

    this.userService.delete(this.userData.id).subscribe({
      next: () => {
        this.authService.logout();
        this.router.navigate(['/']);
        alert('Account deleted successfully.');
      },
      error: (error) => {
        console.error('Error deleting account:', error);

        let errorMessage = 'Error deleting account';

        if (error.error && error.error.message) {
          errorMessage = error.error.message;
        } else if (error.error && typeof error.error === 'string') {
          errorMessage = error.error;
        } else if (error.message) {
          errorMessage = error.message;
        }

        alert(errorMessage);
      }
    });
  }


  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  navigateToCart(): void {
    this.router.navigate(['/cart']);
  }

  navigateToFavorites(): void {
    this.router.navigate(['/favorites']);
  }

  navigateToOrders(): void {
    console.log('navigateToOrders called');

    this.showOrdersSection = true;
    console.log('showOrdersSection set to:', this.showOrdersSection);

    window.scrollTo({top: 0, behavior: 'smooth'});

    setTimeout(() => {
      const ordersSection = document.getElementById('orders-section');
      if (ordersSection) {
        console.log('Found orders section, adding highlight');
        ordersSection.style.border = '2px solid #007bff';
        ordersSection.style.boxShadow = '0 0 10px rgba(0, 123, 255, 0.3)';

        setTimeout(() => {
          ordersSection.style.border = '';
          ordersSection.style.boxShadow = '';
        }, 2000);
      }
    }, 100);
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

    console.log('Sending update request:', {
      orderId: this.selectedOrder.id,
      updateForm: this.updateForm,
      productId: this.updateForm.productId,
      address: this.updateForm.address,
      quantity: this.updateForm.quantity
    });

    this.orderService.updateOrder(this.selectedOrder.id, this.updateForm).subscribe({
      next: (updatedOrder: Order) => {
        console.log('Order updated successfully:', updatedOrder);
        console.log('Updated order details:', JSON.stringify(updatedOrder, null, 2));

        const selectedProduct = this.availableProducts.find(p => p.id === this.updateForm.productId);
        console.log('Selected product for display:', selectedProduct);

        const index = this.orders.findIndex(o => o.id === updatedOrder.id);
        if (index !== -1) {
          const completeUpdatedOrder = {
            ...updatedOrder,
            product: selectedProduct || updatedOrder.product,
            price: selectedProduct ? selectedProduct.price * this.updateForm.quantity : updatedOrder.price,
            quantity: this.updateForm.quantity,
            address: this.updateForm.address
          };

          this.orders[index] = completeUpdatedOrder;
          console.log('Order updated in list with product:', completeUpdatedOrder);
        }

        this.cancelUpdate();

        this.cdr.detectChanges();

        alert('Order updated successfully!');
      },
      error: (err: any) => {
        console.error('Error updating order:', err);
        console.error('Error details:', JSON.stringify(err, null, 2));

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
    if (!this.updateForm.productId || this.updateForm.productId <= 0) {
      console.log('No valid productId in form:', this.updateForm.productId);
      return undefined;
    }

    const product = this.availableProducts.find(p => p.id === this.updateForm.productId);
    console.log('Looking for product with ID:', this.updateForm.productId, 'Found:', product);
    return product;
  }

  testImageLoading(): void {
    console.log('Testing image loading...');

    const testUrl = 'http://localhost:8080/products/img/rose.jpg';
    const img = new Image();

    img.onload = () => {
      console.log('Image loaded successfully:', testUrl);
    };

    img.onerror = () => {
      console.error('Image failed to load:', testUrl);
    };

    img.src = testUrl;
  }

  calculateNewTotal(): number {
    const product = this.getSelectedProduct();
    if (!product) return 0;
    return product.price * this.updateForm.quantity;
  }

  toggleProductDropdown(): void {
    this.showProductDropdown = !this.showProductDropdown;
    console.log('Product dropdown toggled:', this.showProductDropdown);
    console.log('Available products count:', this.availableProducts.length);
    console.log('Available products:', this.availableProducts);

    if (this.showProductDropdown && this.availableProducts.length === 0) {
      console.warn('No products available to show in dropdown');
    }
  }

  closeProductDropdown(): void {
    this.showProductDropdown = false;
    this.cdr.detectChanges();
  }

  selectProduct(product: Product): void {
    console.log('Selecting product:', product);
    this.updateForm.productId = product.id;
    this.showProductDropdown = false;
    console.log('Product selected, form updated:', this.updateForm);
    this.cdr.detectChanges();
  }
}
