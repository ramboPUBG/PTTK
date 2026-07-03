import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Brand, BrandDocument } from './schemas/brand.schema';
import { CreateBrandDto } from './dto/create-brand.dto';
import { UpdateBrandDto } from './dto/update-brand.dto';

@Injectable()
export class BrandsService {
  constructor(
    @InjectModel(Brand.name) private brandModel: Model<BrandDocument>,
  ) {}

  // Function to create a slug from a string
  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  async findAll() {
    return this.brandModel.find().sort({ createdAt: -1 }).exec();
  }

  async findActive() {
    return this.brandModel.find({ isActive: true }).sort({ name: 1 }).exec();
  }

  async findBySlug(slug: string) {
    const brand = await this.brandModel.findOne({ slug }).exec();
    if (!brand) {
      throw new NotFoundException(`Không tìm thấy thương hiệu với slug: ${slug}`);
    }
    return brand;
  }

  async findById(id: string) {
    const brand = await this.brandModel.findById(id).exec();
    if (!brand) {
      throw new NotFoundException(`Không tìm thấy thương hiệu`);
    }
    return brand;
  }

  async create(createBrandDto: CreateBrandDto) {
    const slug = createBrandDto.slug || this.generateSlug(createBrandDto.name);
    
    // Check if slug exists
    const existing = await this.brandModel.findOne({ slug }).exec();
    if (existing) {
      throw new ConflictException('Tên thương hiệu hoặc slug đã tồn tại');
    }

    const createdBrand = new this.brandModel({
      ...createBrandDto,
      slug,
    });
    return createdBrand.save();
  }

  async update(id: string, updateBrandDto: UpdateBrandDto) {
    let slug = updateBrandDto.slug;
    
    if (updateBrandDto.name && !slug) {
       slug = this.generateSlug(updateBrandDto.name);
    }

    if (slug) {
      const existing = await this.brandModel.findOne({ slug, _id: { $ne: id } }).exec();
      if (existing) {
        throw new ConflictException('Tên thương hiệu hoặc slug đã tồn tại');
      }
      updateBrandDto.slug = slug;
    }

    const updatedBrand = await this.brandModel
      .findByIdAndUpdate(id, updateBrandDto, { new: true })
      .exec();
      
    if (!updatedBrand) {
      throw new NotFoundException(`Không tìm thấy thương hiệu`);
    }
    
    return updatedBrand;
  }

  async remove(id: string) {
    const result = await this.brandModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`Không tìm thấy thương hiệu`);
    }
    return result;
  }
}
