import {UserType} from './enums/user-type.enum';

export interface User {
  id: number;
  name: string;
  surname: string;
  username: string;
  email: string;
  userType: UserType;
}
