import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Banner, BannerDocument } from './schemas/banner.schema';
import { CreateBannerDto } from './dto/create-banner.dto';
import { UpdateBannerDto } from './dto/update-banner.dto';

@Injectable()
export class BannersService {
  constructor(
    @InjectModel(Banner.name) private bannerModel: Model<BannerDocument>,
  ) {}

  async findAll(forClient: boolean = false) {
    const query: any = {};
    
    if (forClient) {
      query.isActive = true;
      const now = new Date();
      query.$or = [
        { startDate: { $lte: now }, endDate: { $gte: now } },
        { startDate: { $exists: false } },
        { endDate: { $exists: false } },
        { startDate: null },
        { endDate: null }
      ];
    }
    
    return this.bannerModel.find(query).sort({ position: 1, createdAt: -1 }).exec();
  }

  async findById(id: string) {
    const banner = await this.bannerModel.findById(id).exec();
    if (!banner) {
      throw new NotFoundException(`Không tìm thấy banner`);
    }
    return banner;
  }

  async create(createBannerDto: CreateBannerDto) {
    const createdBanner = new this.bannerModel(createBannerDto);
    return createdBanner.save();
  }

  async update(id: string, updateBannerDto: UpdateBannerDto) {
    const updatedBanner = await this.bannerModel
      .findByIdAndUpdate(id, updateBannerDto, { new: true })
      .exec();
      
    if (!updatedBanner) {
      throw new NotFoundException(`Không tìm thấy banner`);
    }
    
    return updatedBanner;
  }

  async remove(id: string) {
    const result = await this.bannerModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`Không tìm thấy banner`);
    }
    return result;
  }
}
