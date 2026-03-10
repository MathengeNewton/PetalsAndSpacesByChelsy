import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Req,
  Res,
  UseGuards,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { StoreAuthService } from './store-auth.service';
import { CustomerJwtAuthGuard } from './guards/customer-auth.guard';
import { GoogleStoreAuthGuard } from './guards/google-oauth.guard';
import { FacebookStoreAuthGuard } from './guards/facebook-oauth.guard';

function getShopBase(): string {
  const shopUrl = process.env.SHOP_DOMAIN || 'localhost:8000';
  return shopUrl.startsWith('http') ? shopUrl : `http://${shopUrl}`;
}

@Controller('store/auth')
export class StoreAuthController {
  constructor(private storeAuthService: StoreAuthService) {}

  @Get('google')
  @UseGuards(GoogleStoreAuthGuard)
  async googleAuth() {
    // Guard redirects to Google - this never runs
    return;
  }

  @Get('google/callback')
  @UseGuards(GoogleStoreAuthGuard)
  async googleCallback(@Req() req: any, @Res() res: Response) {
    const user = req.user;
    if (!user) {
      return res.redirect(`${getShopBase()}/login?error=Google+auth+failed`);
    }
    try {
      const customer = await this.storeAuthService.findOrCreateFromGoogle(user.tenantId, {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
      });
      const token = this.storeAuthService.signToken(customer);
      return res.redirect(`${getShopBase()}/login?token=${token}&success=google`);
    } catch (e) {
      return res.redirect(`${getShopBase()}/login?error=${encodeURIComponent((e as Error).message)}`);
    }
  }

  @Get('facebook')
  @UseGuards(FacebookStoreAuthGuard)
  async facebookAuth() {
    return;
  }

  @Get('facebook/callback')
  @UseGuards(FacebookStoreAuthGuard)
  async facebookCallback(@Req() req: any, @Res() res: Response) {
    const user = req.user;
    if (!user) {
      return res.redirect(`${getShopBase()}/login?error=Facebook+auth+failed`);
    }
    try {
      const customer = await this.storeAuthService.findOrCreateFromFacebook(user.tenantId, {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
      });
      const token = this.storeAuthService.signToken(customer);
      return res.redirect(`${getShopBase()}/login?token=${token}&success=facebook`);
    } catch (e) {
      return res.redirect(`${getShopBase()}/login?error=${encodeURIComponent((e as Error).message)}`);
    }
  }

  @Post('register')
  async register(
    @Body() body: { tenantId: string; email: string; password: string; name?: string; phone?: string },
  ) {
    const { tenantId, email, password, name, phone } = body;
    if (!tenantId || !email || !password) {
      throw new BadRequestException('tenantId, email, and password required');
    }
    const customer = await this.storeAuthService.register(tenantId, { email, password, name, phone });
    const token = this.storeAuthService.signToken(customer);
    return { accessToken: token, customer: { id: customer.id, email: customer.email, name: customer.name } };
  }

  @Post('login')
  async login(@Body() body: { tenantId: string; email: string; password: string }) {
    const { tenantId, email, password } = body;
    if (!tenantId || !email || !password) {
      throw new BadRequestException('tenantId, email, and password required');
    }
    const customer = await this.storeAuthService.login(tenantId, email, password);
    if (!customer) {
      throw new UnauthorizedException('Invalid email or password');
    }
    const token = this.storeAuthService.signToken(customer);
    return { accessToken: token, customer: { id: customer.id, email: customer.email, name: customer.name } };
  }

  @Get('me')
  @UseGuards(CustomerJwtAuthGuard)
  async me(@Req() req: any) {
    return this.storeAuthService.getProfile(req.user.id);
  }

  @Get('orders')
  @UseGuards(CustomerJwtAuthGuard)
  async orders(@Req() req: any) {
    return this.storeAuthService.getOrders(req.user.id, req.user.tenantId);
  }
}
