import {UserType} from './enums/user-type.enum';

export interface UserAuthResponse {
  token: string;
  name: string;
  surname: string;
  username: string;
  email: string;
  userType: UserType;
  userId: number;
}
