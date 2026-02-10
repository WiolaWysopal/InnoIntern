import { Injectable } from '@nestjs/common';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  login(body: LoginDto) {
    return { message: 'login not implemented yet', data: body };
  }

  register(body: RegisterDto) {
    return { message: 'register not implemented yet', data: body };
  }
}
