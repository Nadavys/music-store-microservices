import { All, Controller, Req, Res } from '@nestjs/common';
import { ApiBody, ApiExcludeEndpoint, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { auth } from './auth.config';
import { toNodeHandler } from 'better-auth/node';

@ApiTags('auth')
@Controller('api/auth')
export class AuthController {
  @All('sign-up/email')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['email', 'password', 'name'],
      properties: {
        email: { type: 'string', example: 'user@example.com' },
        password: { type: 'string', example: 'yourpassword' },
        name: { type: 'string', example: 'Your Name' },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'User created' })
  async handleSignUp(@Req() req: Request, @Res() res: Response) {
    return toNodeHandler(auth)(req, res);
  }

  @All('sign-in/email')
  @ApiOperation({ summary: 'Sign in and receive a bearer token' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['email', 'password'],
      properties: {
        email: { type: 'string', example: 'user1@example.com' },
        password: { type: 'string', example: 'a12345' },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Returns a bearer token',
    schema: {
      type: 'object',
      properties: {
        token: { type: 'string' },
      },
    },
  })
  async handleSignIn(@Req() req: Request, @Res() res: Response) {
    return toNodeHandler(auth)(req, res);
  }

  @All('sign-out')
  @ApiOperation({ summary: 'Sign out' })
  @ApiResponse({ status: 200, description: 'Signed out' })
  async handleSignOut(@Req() req: Request, @Res() res: Response) {
    return toNodeHandler(auth)(req, res);
  }

  @All('*')
  @ApiExcludeEndpoint()
  async handleAuth(@Req() req: Request, @Res() res: Response) {
    return toNodeHandler(auth)(req, res);
  }
}