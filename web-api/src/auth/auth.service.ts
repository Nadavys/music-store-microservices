import { Injectable } from '@nestjs/common';
import { auth } from './auth.config';
import { Request } from 'express';

@Injectable()
export class AuthService {
  async getSession(req: Request) {
    return auth.api.getSession({ headers: req.headers as any });
  }
}