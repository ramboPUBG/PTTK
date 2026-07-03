import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SizeGuideService } from './size-guide.service';
import { SizeGuideController } from './size-guide.controller';
import { SizeGuide, SizeGuideSchema } from './schemas/size-guide.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: SizeGuide.name, schema: SizeGuideSchema }]),
  ],
  controllers: [SizeGuideController],
  providers: [SizeGuideService],
  exports: [SizeGuideService],
})
export class SizeGuideModule {}
