import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Category, CategoryDocument } from './schemas/category.schema';
import { Product, ProductDocument } from '../products/schemas/product.schema';

type CategoryLean = Omit<Category, 'createdAt' | 'updatedAt'> & {
  _id: Types.ObjectId;
  parentId: Types.ObjectId | null;
  createdAt?: Date;
  updatedAt?: Date;
};

type CategoryWithCount = CategoryLean & {
  count: number;
};

type CategoryTreeNode = CategoryWithCount & {
  children: CategoryTreeNode[];
};

type CategoryCount = {
  _id: Types.ObjectId;
  count: number;
};

@Injectable()
export class CategoriesService {
  constructor(
    @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
  ) {}

  async findAll(activeOnly: boolean = true): Promise<CategoryWithCount[]> {
    const filter: Record<string, unknown> = {};
    if (activeOnly) filter.isActive = true;

    const categories = await this.categoryModel
      .find(filter)
      .sort({ order: 1, name: 1 })
      .lean<CategoryLean[]>();

    const categoryIds = categories.map((cat) => new Types.ObjectId(cat._id.toString()));
    const counts = await this.productModel.aggregate<CategoryCount>([
      {
        $match: {
          categoryId: { $in: categoryIds },
          status: 'active',
        },
      },
      {
        $group: {
          _id: '$categoryId',
          count: { $sum: 1 },
        },
      },
    ]);

    const countMap = new Map<string, number>();
    counts.forEach((c) => {
      countMap.set(c._id.toString(), c.count);
    });

    return categories.map((cat) => ({
      ...cat,
      count: countMap.get(cat._id.toString()) || 0,
    }));
  }

  async findBySlug(slug: string): Promise<CategoryDocument> {
    const category = await this.categoryModel.findOne({ slug, isActive: true });
    if (!category) {
      throw new NotFoundException('Không tìm thấy danh mục');
    }
    return category;
  }

  async findById(id: string): Promise<CategoryDocument> {
    const category = await this.categoryModel.findById(id);
    if (!category) {
      throw new NotFoundException('Không tìm thấy danh mục');
    }
    return category;
  }

  async create(data: Partial<Category>): Promise<CategoryDocument> {
    const existing = await this.categoryModel.findOne({ slug: data.slug });
    if (existing) {
      throw new ConflictException('Slug danh mục đã tồn tại');
    }
    return new this.categoryModel(data).save();
  }

  async update(id: string, data: Partial<Category>): Promise<CategoryDocument> {
    const category = await this.categoryModel.findByIdAndUpdate(id, data, {
      new: true,
    });
    if (!category) {
      throw new NotFoundException('Không tìm thấy danh mục');
    }
    return category;
  }

  async delete(id: string): Promise<void> {
    // Check if has children
    const children = await this.categoryModel.countDocuments({ parentId: id });
    if (children > 0) {
      throw new ConflictException('Không thể xóa danh mục có danh mục con');
    }
    await this.categoryModel.findByIdAndDelete(id);
  }

  async getTree(): Promise<CategoryTreeNode[]> {
    const categories = await this.categoryModel
      .find({ isActive: true })
      .sort({ order: 1 })
      .lean<CategoryLean[]>();

    const categoryIds = categories.map((cat) => new Types.ObjectId(cat._id.toString()));
    const counts = await this.productModel.aggregate<CategoryCount>([
      {
        $match: {
          categoryId: { $in: categoryIds },
          status: 'active',
        },
      },
      {
        $group: {
          _id: '$categoryId',
          count: { $sum: 1 },
        },
      },
    ]);

    const countMap = new Map<string, number>();
    counts.forEach((c) => {
      countMap.set(c._id.toString(), c.count);
    });

    // Build tree structure
    const map = new Map<string, CategoryTreeNode>();
    const roots: CategoryTreeNode[] = [];

    categories.forEach((cat) => {
      map.set(cat._id.toString(), {
        ...cat,
        count: countMap.get(cat._id.toString()) || 0,
        children: [],
      });
    });

    categories.forEach((cat) => {
      const node = map.get(cat._id.toString());
      if (!node) return;
      if (cat.parentId) {
        const parent = map.get(cat.parentId.toString());
        if (parent) {
          parent.children.push(node);
        }
      } else {
        roots.push(node);
      }
    });

    return roots;
  }

  // Seed default categories
  async seed(): Promise<void> {
    const count = await this.categoryModel.countDocuments();
    if (count > 0) return;

    const categories = [
      {
        name: 'Áo Nam',
        slug: 'ao-nam',
        icon: '👕',
        order: 1,
      },
      {
        name: 'Quần Nam',
        slug: 'quan-nam',
        icon: '👖',
        order: 2,
      },
      {
        name: 'Áo Nữ',
        slug: 'ao-nu',
        icon: '👚',
        order: 3,
      },
      {
        name: 'Váy & Đầm',
        slug: 'vay-dam',
        icon: '👗',
        order: 4,
      },
      {
        name: 'Phụ kiện',
        slug: 'phu-kien',
        icon: '🎒',
        order: 5,
      },
    ];

    await this.categoryModel.insertMany(categories);
    console.log('✅ Seeded categories');
  }
}
