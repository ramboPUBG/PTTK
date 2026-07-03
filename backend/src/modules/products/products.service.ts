import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, SortOrder, Types } from 'mongoose';
import {
  Product,
  ProductDocument,
  ProductStatus,
} from './schemas/product.schema';
import { ProductFilterDto } from './dto/product-filter.dto';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PaginatedResult } from '../../common/dto/pagination.dto';

type RegexFilter = {
  $regex: string;
  $options: 'i';
};

type PriceFilter = {
  $gte?: number;
  $lte?: number;
};

type ProductQuery = {
  status?: ProductStatus;
  $or?: Array<
    | { title: RegExp }
    | { brand: RegExp }
    | { description: RegExp }
    | { tags: RegExp }
  >;
  categoryId?: Types.ObjectId;
  sellingPrice?: PriceFilter;
  brand?: RegexFilter;
  gender?: string;
  material?: RegexFilter;
  'variants.size'?: string;
  'variants.color'?: string;
  isFeatured?: boolean;
  isNewArrival?: boolean;
};

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
  ) {}

  async findAll(filterDto: ProductFilterDto): Promise<PaginatedResult<Product>> {
    const {
      page = 1,
      limit = 20,
      q,
      categoryId,
      category,
      minPrice,
      maxPrice,
      brand,
      gender,
      material,
      sort,
      size,
      color,
    } = filterDto;

    const query: ProductQuery = { status: ProductStatus.ACTIVE };

    if (q?.trim()) {
      const keyword = q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(keyword, 'i');
      query.$or = [
        { title: regex },
        { brand: regex },
        { description: regex },
        { tags: regex },
      ];
    }

    const catId = categoryId || category;
    if (catId) {
      if (Types.ObjectId.isValid(catId)) {
        query.categoryId = new Types.ObjectId(catId);
      } else {
        query.categoryId = new Types.ObjectId();
      }
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      query.sellingPrice = {};
      if (minPrice !== undefined) query.sellingPrice.$gte = minPrice;
      if (maxPrice !== undefined) query.sellingPrice.$lte = maxPrice;
    }

    if (brand) {
      query.brand = { $regex: brand, $options: 'i' };
    }

    if (material) {
      query.material = { $regex: material, $options: 'i' };
    }
    
    if (gender) {
      query.gender = gender;
    }

    if (size) {
      query['variants.size'] = size;
    }

    if (color) {
      query['variants.color'] = color;
    }

    if (filterDto.isFeatured === 'true' || filterDto.isFeatured === true) {
      query.isFeatured = true;
    }

    if (filterDto.isNewArrival === 'true' || filterDto.isNewArrival === true) {
      query.isNewArrival = true;
    }

    let sortOptions: Record<string, SortOrder> = { createdAt: -1 };
    if (sort === 'price_asc') {
      sortOptions = { sellingPrice: 1 };
    } else if (sort === 'price_desc') {
      sortOptions = { sellingPrice: -1 };
    } else if (sort === 'popular') {
      sortOptions = { viewCount: -1 };
    } else if (sort === 'newest') {
      sortOptions = { createdAt: -1 };
    }

    const mongoQuery: Record<string, unknown> = query;
    const total = await this.productModel.countDocuments(mongoQuery);
    const skip = (page - 1) * limit;

    const items = await this.productModel
      .find(mongoQuery)
      .sort(sortOptions)
      .skip(skip)
      .limit(limit)
      .populate('categoryId', 'name slug')
      .exec();

    return new PaginatedResult(items, total, page, limit);
  }

  async findOne(id: string): Promise<Product> {
    const product = await this.productModel
      .findById(id)
      .populate('categoryId', 'name slug')
      .exec();

    if (!product || product.status !== ProductStatus.ACTIVE) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async create(createProductDto: CreateProductDto): Promise<Product> {
    const slug =
      createProductDto.title
        .toLowerCase()
        .replace(/[^a-z0-9\u00C0-\u024F\u1E00-\u1EFF]+/gi, '-') 
        .replace(/(^-|-$)+/g, '') +
      '-' +
      Date.now();

    let totalStock = 0;
    if (createProductDto.variants) {
      totalStock = createProductDto.variants.reduce((sum, v) => sum + (v.stock || 0), 0);
    }

    const createdProduct = new this.productModel({
      ...createProductDto,
      slug,
      totalStock,
      status: ProductStatus.ACTIVE,
    });

    return createdProduct.save();
  }

  async update(id: string, updateProductDto: UpdateProductDto): Promise<Product> {
    const product = await this.productModel.findById(id);
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    let updateData = { ...updateProductDto } as any;
    
    if (updateProductDto.variants) {
      updateData.totalStock = updateProductDto.variants.reduce((sum, v) => sum + (v.stock || 0), 0);
    }

    const updatedProduct = await this.productModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .exec();

    if (!updatedProduct) {
      throw new NotFoundException('Product not found');
    }
    return updatedProduct;
  }

  async remove(id: string): Promise<void> {
    const product = await this.productModel.findById(id);
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    await this.productModel.findByIdAndDelete(id).exec();
  }

  async findAllForAdmin(filterDto: ProductFilterDto): Promise<PaginatedResult<Product>> {
    const { page = 1, limit = 20, q, categoryId, sort } = filterDto;
    const query: any = {};
    if (filterDto.status) {
      query.status = filterDto.status;
    }
    if (q?.trim()) {
      const keyword = q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(keyword, 'i');
      query.$or = [{ title: regex }, { brand: regex }, { tags: regex }];
    }
    if (categoryId) {
      query.categoryId = new Types.ObjectId(categoryId);
    }
    let sortOptions: any = { createdAt: -1 };
    if (sort === 'oldest') sortOptions = { createdAt: 1 };
    const total = await this.productModel.countDocuments(query);
    const skip = (page - 1) * limit;
    const items = await this.productModel
      .find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(limit)
      .populate('categoryId', 'name slug')
      .exec();
    return new PaginatedResult(items, total, page, limit);
  }

  async updateStatus(id: string, status: ProductStatus): Promise<Product> {
    const product = await this.productModel
      .findByIdAndUpdate(id, { status }, { new: true })
      .exec();
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    return product;
  }

  async getUniqueBrands() {
    const brands = await this.productModel.distinct('brand', { status: ProductStatus.ACTIVE }).exec();
    return { success: true, data: brands.filter(Boolean) };
  }
}
