// auth.service.ts
import { Injectable } from '@nestjs/common';

@Injectable()
export class AuthService {
  login(body: any) {
    // tymczasowo zwracamy body, później wstawisz logikę logowania
    return { message: 'login not implemented yet', data: body };
  }

  register(body: any) {
    // tymczasowo zwracamy body, później wstawisz logikę rejestracji
    return { message: 'register not implemented yet', data: body };
  }
}