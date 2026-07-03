import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { SizeGuideService } from './size-guide.service';
import { CreateSizeGuideDto } from './dto/create-size-guide.dto';
import { UpdateSizeGuideDto } from './dto/update-size-guide.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@Controller('size-guides')
export class SizeGuideController {
  constructor(private readonly sizeGuideService: SizeGuideService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async create(@Body() createSizeGuideDto: CreateSizeGuideDto) {
    const data = await this.sizeGuideService.create(createSizeGuideDto);
    return { success: true, data, message: 'Tạo bảng size thành công' };
  }

  @Get()
  async findAll() {
    const data = await this.sizeGuideService.findAll();
    return { success: true, data };
  }

  @Get('category/:categoryId')
  async findByCategory(@Param('categoryId') categoryId: string) {
    const data = await this.sizeGuideService.findByCategory(categoryId);
    return { success: true, data };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const data = await this.sizeGuideService.findById(id);
    return { success: true, data };
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async update(
    @Param('id') id: string,
    @Body() updateSizeGuideDto: UpdateSizeGuideDto,
  ) {
    const data = await this.sizeGuideService.update(id, updateSizeGuideDto);
    return { success: true, data, message: 'Cập nhật bảng size thành công' };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async remove(@Param('id') id: string) {
    await this.sizeGuideService.remove(id);
    return { success: true, message: 'Xóa bảng size thành công' };
  }
}
