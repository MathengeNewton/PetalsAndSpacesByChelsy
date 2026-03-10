import { Module } from '@nestjs/common';
import { StoreController } from './store.controller';
import { StoreService } from './store.service';
import { StoreAuthModule } from './auth/store-auth.module';
import { PrismaModule } from '../prisma/prisma.module';
import { MediaModule } from '../media/media.module';
import { CartModule } from '../cart/cart.module';
import { OrdersModule } from '../orders/orders.module';
import { GiftCardsModule } from '../gift-cards/gift-cards.module';

@Module({
  imports: [PrismaModule, MediaModule, CartModule, OrdersModule, GiftCardsModule, StoreAuthModule],
  controllers: [StoreController],
  providers: [StoreService],
})
export class StoreModule {}
