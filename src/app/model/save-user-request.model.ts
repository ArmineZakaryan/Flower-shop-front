import {UserType} from './enums/user-type.enum';

export interface SaveUserRequest {
  name: string;
  surname: string;
  username: string;
  email: string;
  password: string;
  userType: UserType;
}
