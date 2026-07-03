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
import { BrandsService } from './brands.service';
import { CreateBrandDto } from './dto/create-brand.dto';
import { UpdateBrandDto } from './dto/update-brand.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@Controller('brands')
export class BrandsController {
  constructor(private readonly brandsService: BrandsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async create(@Body() createBrandDto: CreateBrandDto) {
    const data = await this.brandsService.create(createBrandDto);
    return { success: true, data, message: 'Tạo thương hiệu thành công' };
  }

  @Get()
  async findAll() {
    const data = await this.brandsService.findAll();
    return { success: true, data };
  }

  @Get('active')
  async findActive() {
    const data = await this.brandsService.findActive();
    return { success: true, data };
  }

  @Get(':slug')
  async findOne(@Param('slug') slug: string) {
    const data = await this.brandsService.findBySlug(slug);
    return { success: true, data };
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async update(
    @Param('id') id: string,
    @Body() updateBrandDto: UpdateBrandDto,
  ) {
    const data = await this.brandsService.update(id, updateBrandDto);
    return { success: true, data, message: 'Cập nhật thương hiệu thành công' };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async remove(@Param('id') id: string) {
    await this.brandsService.remove(id);
    return { success: true, message: 'Xóa thương hiệu thành công' };
  }
}
