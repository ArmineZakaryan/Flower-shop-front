import {ChangeDetectorRef, Component, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {HeaderComponent} from '../header.component';
import {FooterComponent} from '../footer.component';
import {CartItemService} from '../../services/cart.item.service';
import {OrderService} from '../../services/order.service';
import {AuthService} from '../../services/auth.service';
import {Router} from '@angular/router';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, HeaderComponent, FooterComponent],
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css']
})
export class CartComponent implements OnInit {

  cartItems: any[] = [];
  isLoading = false;
  totalAmount = 0;

  constructor(
    private cartService: CartItemService,
    private orderService: OrderService,
    private authService: AuthService,
    protected router: Router,
    private cdr: ChangeDetectorRef
  ) {
  }

  ngOnInit(): void {
    this.loadCartItems();

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        console.log('🔄 User returned to cart tab, refreshing...');
        this.loadCartItems();
      }
    });

    setInterval(() => {
      if (!document.hidden) {
        console.log('Auto-refreshing cart...');
        this.loadCartItems();
      }
    }, 60000);
  }

  loadCartItems(): void {
    console.log('Loading cart items...');
    this.isLoading = true;
    this.cdr.detectChanges();
    const user = this.authService.getUser();
    console.log(' Loading cart for user:', user);

    this.cartService.getMyCart().subscribe({
      next: (cartItems: any[]) => {

        this.cartItems = cartItems.map((item, index) => {
          const product = {
            id: item.productId,
            name: item.productName,
            description: item.productDescription,
            price: item.productPrice,
            image: item.productImage
          };

          const cartItem = {
            id: Number(item.id),
            product: product,
            quantity: item.quantity || 1,
            userId: item.userId,
            _originalId: item.id,
            _backendItem: item
          };

          return cartItem;
        });

        this.totalAmount = this.cartItems.reduce((total, item) => {
          return total + (item.product?.price || 0) * (item.quantity || 1);
        }, 0);

        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error(' Error loading cart items:', error);
        this.cartItems = [];
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  debugCartOwnership(): void {
    console.log(' Debugging cart ownership...');

    const user = this.authService.getUser();
    console.log(' Current user:', user);

    if (user) {
      console.log(' User ID:', user.id);
      console.log(' User Email:', user.email);
    }

    console.log(' Cart items:', this.cartItems);
    this.cartItems.forEach((item, index) => {
      console.log(` Cart item ${index + 1}:`, {
        id: item.id,
        productId: item.product?.id,
        productName: item.product?.name,
        quantity: item.quantity
      });
    });

    const token = this.authService.getToken();
    console.log(' JWT Token exists:', !!token);
    if (token) {
      console.log(' JWT Token (first 50 chars):', token.substring(0, 50) + '...');
    }
  }

  testAuthentication(): void {
    console.log(' Testing authentication...');

    const token = this.authService.getToken();
    const user = this.authService.getUser();

    console.log(' Token in storage:', !!token);
    console.log(' User in storage:', !!user);

    if (token && user) {
      console.log(' Both token and user exist');
      console.log(' Token length:', token.length);
      console.log(' User ID:', user.id);

      this.cartService.getMyCart().subscribe({
        next: (cartItems) => {
          console.log(' Auth test successful, cart items loaded:', cartItems.length);
        },
        error: (error) => {
          console.error('Auth test failed:', error);
          console.error('Status:', error.status);
          console.error('Status text:', error.statusText);
        }
      });
    } else {
      console.error('Missing authentication data');
      if (!token) console.error('No JWT token');
      if (!user) console.error('No user data');
    }
  }

  forceRefreshCart(): void {
    console.log('Force refreshing cart cache...');

    this.cartItems = [];
    this.totalAmount = 0;
    this.cdr.detectChanges();

    this.loadCartItems();

    setTimeout(() => {
      alert('Cart refreshed! Please try removing the item again.');
    }, 500);
  }

  testBackendConnection(): void {
    console.log('Testing backend connection...');

    this.cartService.getMyCart().subscribe({
      next: (cartItems) => {
        console.log('Backend connection successful!');
        console.log('Cart items loaded:', cartItems.length);
        alert('Backend connection is working! Found ' + cartItems.length + ' cart items.');
      },
      error: (error) => {
        console.error('Backend connection failed:', error);
        console.error('Status:', error.status);
        console.error('Status Text:', error.statusText);

        if (error.status === 401) {
          alert('Backend says: Unauthorized (401). Token issue!');
        } else if (error.status === 403) {
          alert('Backend says: Forbidden (403). Permission issue!');
        } else {
          alert('Backend connection failed: ' + error.status + ' ' + error.statusText);
        }
      }
    });
  }

  fixTokenStorage(): void {
    const sessionToken = sessionStorage.getItem('auth_token');
    const localToken = localStorage.getItem('auth_token');
    const oldToken = localStorage.getItem('jwtToken');

    console.log('SessionStorage (auth_token):', !!sessionToken);
    console.log('LocalStorage (auth_token):', !!localToken);
    console.log('LocalStorage (jwtToken - old):', !!oldToken);

    const authServiceToken = this.authService.getToken();
    const authServiceUser = this.authService.getUser();
    const isLoggedIn = this.authService.isLoggedIn();

    console.log('AuthService getToken():', !!authServiceToken);
    console.log('AuthService getUser():', !!authServiceUser);
    console.log('AuthService isLoggedIn():', isLoggedIn);

    if (oldToken && !sessionToken && !localToken) {
      console.log('Found old token, migrating to new storage...');
      this.authService.setToken(oldToken);
      console.log('Token migrated to new storage system');
      alert('Token storage fixed! Please try removing the item again.');
    } else if (!authServiceToken && (sessionToken || localToken || oldToken)) {
      console.log('Token exists but AuthService not finding it, forcing refresh...');
      const tokenToUse = sessionToken || localToken || oldToken;
      if (tokenToUse) {
        this.authService.clearAuthData();
        this.authService.setToken(tokenToUse);
        console.log('Token storage refreshed');
        alert('Token storage refreshed! Please try removing the item again.');
      }
    } else if (!authServiceToken) {
      console.error('No token found anywhere!');
      alert('No authentication token found. Please log in again.');
      this.router.navigate(['/login']);
    } else {
      console.log('Token storage appears to be working correctly');
      alert('Token storage is working. If issues persist, check console logs for more details.');
    }

    console.log(' ========== END TOKEN STORAGE DEBUG ==========');
  }

  removeFromCart(cartItemId: number): void {
    console.log(' Removing cart item:', cartItemId);

    const user = this.authService.getUser();
    console.log(' Current user:', user);

    const token = this.authService.getToken();
    console.log(' JWT Token exists:', !!token);

    const cartItem = this.cartItems.find(item => item.id === cartItemId);
    if (!cartItem) {
      console.error(' Cart item not found in current cart. ID:', cartItemId);
      console.error(' Available IDs:', this.cartItems.map(item => item.id));
      alert('Cart item not found. The cart may have been updated. Please refresh page.');
      this.loadCartItems(); // Refresh cart
      return;
    }

    console.log(' Found cart item to delete:', cartItem);
    console.log(' Cart item ID:', cartItem.id);
    console.log(' Original ID from backend:', cartItem._originalId);

    const idToDelete = Number(cartItem.id);
    if (isNaN(idToDelete) || idToDelete <= 0) {
      console.error(' Invalid cart item ID:', cartItem.id);
      alert('Invalid cart item ID. Please refresh the page and try again.');
      this.loadCartItems();
      return;
    }

    console.log(' Final ID to send to backend:', idToDelete);
    console.log(' ID type:', typeof idToDelete);

    this.isLoading = true;
    this.cdr.detectChanges();

    this.cartService.remove(idToDelete).subscribe({
      next: () => {
        console.log(' Cart item removed successfully');
        this.isLoading = false;
        this.loadCartItems();
      },
      error: (error) => {
        console.error(' Error removing from cart:', error);
        console.error(' Error details:', {
          status: error.status,
          statusText: error.statusText,
          message: error.message,
          error: error.error,
          url: error.url
        });

        this.isLoading = false;
        this.cdr.detectChanges();

        if (error.status === 404) {
          console.warn(' Cart item not found on server. Force refreshing cart...');
          alert('Cart item not found. It may have been already removed. Force refreshing cart...');

          this.cartItems = [];
          this.totalAmount = 0;
          this.cdr.detectChanges();

          setTimeout(() => {
            this.loadCartItems();
          }, 100);
        } else if (error.status === 403) {
          alert('You do not have permission to remove this item.');
        } else if (error.status === 401) {
          alert('You are not authenticated. Please log in again.');
          this.router.navigate(['/login']);
        } else {
          alert('Error removing item from cart. Please try again.');
        }
      }
    });
  }

  checkout(): void {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    if (this.cartItems.length === 0) {
      alert('Your cart is empty!');
      return;
    }

    const user = this.authService.getUser();
    if (!user) {
      this.router.navigate(['/login']);
      return;
    }

    const userId = user.id;

    const address = prompt('Please enter your delivery address:');
    if (!address || address.trim() === '') {
      alert('Delivery address is required!');
      return;
    }

    console.log('Starting checkout process...');
    console.log('Cart items:', this.cartItems);
    console.log('User ID:', userId);
    console.log('Delivery address:', address);

    this.createOrders(userId, address.trim());
  }

  createOrders(userId: number, address: string): void {
    console.log('Creating orders for cart items...');
    console.log('User ID:', userId);
    console.log('Address:', address);
    console.log('Cart items to process:', this.cartItems.length);

    if (this.cartItems.length === 0) {
      console.error('No cart items to process');
      alert('No items in cart to order.');
      return;
    }

    const orderPromises = this.cartItems.map((item, index) => {
      console.log(`Processing item ${index + 1}/${this.cartItems.length}:`, item.product?.name);

      const orderRequest = {
        productId: item.product?.id,
        address: address,
        quantity: item.quantity || 1,
        userId: userId
      };

      console.log(`Order request ${index + 1}:`, orderRequest);
      console.log(`Product ID: ${item.product?.id}`);
      console.log(`Quantity: ${item.quantity || 1}`);
      console.log(`User ID in request body: ${userId}`);

      if (!orderRequest.productId) {
        console.error(`Missing product ID for item ${index + 1}:`, item);
        return Promise.reject(new Error('Product ID is missing'));
      }
      if (!orderRequest.address) {
        console.error(`Missing address for item ${index + 1}`);
        return Promise.reject(new Error('Address is missing'));
      }

      console.log(`Sending order ${index + 1} to backend...`);
      return this.orderService.save(orderRequest, userId).toPromise()
        .then(result => {
          console.log(`Order ${index + 1} created successfully:`, result);
          return result;
        })
        .catch(error => {
          console.error(`Order ${index + 1} failed:`, error);
          console.error(`Error details for item ${index + 1}:`, {
            status: error.status,
            statusText: error.statusText,
            message: error.message,
            error: error.error
          });
          throw error;
        });
    });

    console.log(`🔄 Waiting for ${orderPromises.length} orders to complete...`);

    Promise.all(orderPromises)
      .then(orders => {
        console.log('All orders created successfully:', orders);
        console.log(`Total orders created: ${orders.length}`);

        this.clearCartAfterOrder();

        alert(`Order placed successfully! ${orders.length} item(s) ordered.`);

        this.router.navigate(['/account']);
      })
      .catch(error => {
        console.error('Error creating orders:', error);
        console.error('Full error details:', {
          message: error.message,
          stack: error.stack,
          status: error.status,
          statusText: error.statusText
        });

        if (error.message && error.message.includes('Product ID is missing')) {
          alert('Error: Product information is missing. Please refresh cart and try again.');
        } else if (error.message && error.message.includes('Address is missing')) {
          alert('Error: Delivery address is missing. Please try again.');
        } else if (error.status === 401) {
          alert('Error: You are not authenticated. Please log in again.');
          this.router.navigate(['/login']);
        } else if (error.status === 403) {
          alert('Error: You do not have permission to place orders.');
        } else if (error.status === 400) {
          alert('Error: Invalid order data. Please check your cart and try again.');
        } else {
          alert(`Error placing order: ${error.message || 'Unknown error occurred. Please try again.'}`);
        }
      });
  }

  clearCartAfterOrder(): void {
    console.log('Clearing cart after order...');

    const removePromises = this.cartItems.map(item =>
      this.cartService.remove(item.id).toPromise()
    );

    Promise.all(removePromises)
      .then(() => {
        console.log('Cart cleared successfully');
        this.cartItems = [];
        this.totalAmount = 0;
        this.cdr.detectChanges();
      })
      .catch(error => {
        console.error('Error clearing cart:', error);
      });
  }

  getImage(imageName: string): string {
    return `http://localhost:8080/products/img/${imageName}`;
  }
}
