import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SizeGuide, SizeGuideDocument } from './schemas/size-guide.schema';
import { CreateSizeGuideDto } from './dto/create-size-guide.dto';
import { UpdateSizeGuideDto } from './dto/update-size-guide.dto';

@Injectable()
export class SizeGuideService {
  constructor(
    @InjectModel(SizeGuide.name) private sizeGuideModel: Model<SizeGuideDocument>,
  ) {}

  async findAll() {
    return this.sizeGuideModel.find().populate('categoryId', 'name slug').sort({ createdAt: -1 }).exec();
  }

  async findByCategory(categoryId: string) {
    const sizeGuide = await this.sizeGuideModel.findOne({ categoryId, isActive: true }).exec();
    if (!sizeGuide) {
      throw new NotFoundException(`Không tìm thấy bảng size cho danh mục này`);
    }
    return sizeGuide;
  }

  async findById(id: string) {
    const sizeGuide = await this.sizeGuideModel.findById(id).populate('categoryId', 'name slug').exec();
    if (!sizeGuide) {
      throw new NotFoundException(`Không tìm thấy bảng size`);
    }
    return sizeGuide;
  }

  async create(createSizeGuideDto: CreateSizeGuideDto) {
    const created = new this.sizeGuideModel(createSizeGuideDto);
    return created.save();
  }

  async update(id: string, updateSizeGuideDto: UpdateSizeGuideDto) {
    const updated = await this.sizeGuideModel
      .findByIdAndUpdate(id, updateSizeGuideDto, { new: true })
      .exec();
      
    if (!updated) {
      throw new NotFoundException(`Không tìm thấy bảng size`);
    }
    
    return updated;
  }

  async remove(id: string) {
    const result = await this.sizeGuideModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`Không tìm thấy bảng size`);
    }
    return result;
  }
}
