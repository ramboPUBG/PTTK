import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ShippingService } from './modules/shipping/shipping.service';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const shippingService = app.get(ShippingService);

  console.log('Seeding Shipping Providers...');

  const providers = [
    {
      name: 'Giao Hàng Tiết Kiệm',
      code: 'GHTK',
      baseFee: 25000,
      estimatedDays: '2-3 ngày',
      isActive: true,
      logo: 'https://cdn.haitrieu.com/wp-content/uploads/2022/05/Logo-GHTK-H.png'
    },
    {
      name: 'Giao Hàng Nhanh',
      code: 'GHN',
      baseFee: 35000,
      estimatedDays: '1-2 ngày',
      isActive: true,
      logo: 'https://cdn.haitrieu.com/wp-content/uploads/2022/05/Logo-GHN-Orange.png'
    },
    {
      name: 'Viettel Post',
      code: 'VTP',
      baseFee: 30000,
      estimatedDays: '2-4 ngày',
      isActive: true,
      logo: 'https://cdn.haitrieu.com/wp-content/uploads/2022/05/Logo-Viettel-Post-Transparent.png'
    }
  ];

  for (const p of providers) {
    try {
      await shippingService.createProvider(p);
      console.log(`Created: ${p.name}`);
    } catch (e: any) {
      if (e.message.includes('tồn tại')) {
        console.log(`Skipped (Already exists): ${p.name}`);
      } else {
        console.error(`Error creating ${p.name}:`, e.message);
      }
    }
  }

  console.log('Seeding Done!');
  await app.close();
  process.exit(0);
}

void bootstrap();
