import {Product} from './Product';
import {Status} from './enums/status.enum';

export interface User {
  id: number;
  name: string;
  email: string;
  userType: string;
}

export interface Order {
  id: number;
  userId: number;
  user?: User; // User object from OrderDto
  price: number;
  status: Status;
  orderDate: string;
  product: Product;
  address: string;
  quantity: number;
}
