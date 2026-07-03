import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserRole } from './modules/users/schemas/user.schema';
import { Category } from './modules/categories/schemas/category.schema';
import {
  Product,
  ProductStatus,
} from './modules/products/schemas/product.schema';
import * as bcrypt from 'bcrypt';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const userModel = app.get<Model<User>>(getModelToken(User.name));
  const categoryModel = app.get<Model<Category>>(getModelToken(Category.name));
  const productModel = app.get<Model<Product>>(getModelToken(Product.name));

  console.log('Clearing existing data and indexes...');
  try {
    await productModel.collection.dropIndex('product_text_search');
  } catch {
    // ignore if index doesn't exist
  }
  await userModel.deleteMany({});
  await categoryModel.deleteMany({});
  await productModel.deleteMany({});

  console.log('Seeding Users...');
  const salt = await bcrypt.genSalt();
  const hashedPassword = await bcrypt.hash('123456', salt);

  await userModel.create({
    fullName: 'Admin Quản Trị',
    email: 'admin@gmail.com',
    password: hashedPassword,
    role: UserRole.ADMIN,
  });

  await userModel.create({
    fullName: 'Khách hàng A',
    email: 'customer@gmail.com',
    password: hashedPassword,
    role: UserRole.CUSTOMER,
  });

  console.log('Seeding Categories...');
  const catAoThun = await categoryModel.create({
    name: 'Áo thun',
    slug: 'ao-thun',
    icon: '👕',
  });
  const catAoSoMi = await categoryModel.create({
    name: 'Áo sơ mi',
    slug: 'ao-so-mi',
    icon: '👔',
  });
  const catQuanJeans = await categoryModel.create({
    name: 'Quần Jeans',
    slug: 'quan-jeans',
    icon: '👖',
  });
  const catVayDam = await categoryModel.create({
    name: 'Váy / Đầm',
    slug: 'vay-dam',
    icon: '👗',
  });

  console.log('Seeding Products...');
  await productModel.create([
    {
      title: 'Áo Thun Cotton Basic Nam Nữ Dáng Suông',
      brand: 'Coolmate',
      categoryId: catAoThun._id,
      sellingPrice: 150000,
      originalPrice: 200000,
      totalStock: 300,
      gender: 'unisex',
      status: ProductStatus.ACTIVE,
      slug: 'ao-thun-cotton-basic-' + Date.now(),
      images: [
        {
          url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800',
          isMain: true,
        },
      ],
      description: 'Áo thun cotton 100% thấm hút mồ hôi, co giãn 4 chiều.',
      variants: [
        { size: 'M', color: 'Trắng', stock: 100, isActive: true },
        { size: 'L', color: 'Trắng', stock: 100, isActive: true },
        { size: 'XL', color: 'Trắng', stock: 100, isActive: true },
      ]
    },
    {
      title: 'Áo Sơ Mi Nam Công Sở Dài Tay Chống Nhăn',
      brand: 'Owen',
      categoryId: catAoSoMi._id,
      sellingPrice: 450000,
      originalPrice: 550000,
      totalStock: 200,
      gender: 'men',
      status: ProductStatus.ACTIVE,
      slug: 'ao-so-mi-nam-cong-so-' + Date.now(),
      images: [
        {
          url: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800',
          isMain: true,
        },
      ],
      description: 'Sơ mi nam công sở vải bamboo chống nhăn, thoáng mát.',
      variants: [
        { size: '39', color: 'Xanh nhạt', stock: 100, isActive: true },
        { size: '40', color: 'Xanh nhạt', stock: 100, isActive: true },
      ]
    },
    {
      title: 'Quần Jeans Nữ Lưng Cao Ống Rộng Tôn Dáng',
      brand: 'Zara',
      categoryId: catQuanJeans._id,
      sellingPrice: 350000,
      originalPrice: 450000,
      totalStock: 150,
      gender: 'women',
      status: ProductStatus.ACTIVE,
      slug: 'quan-jeans-nu-lung-cao-' + Date.now(),
      images: [
        {
          url: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=800',
          isMain: true,
        },
      ],
      description: 'Quần jeans nữ lưng cao ống rộng giúp hack dáng, tôn eo.',
      variants: [
        { size: 'S', color: 'Xanh đậm', stock: 50, isActive: true },
        { size: 'M', color: 'Xanh đậm', stock: 50, isActive: true },
        { size: 'L', color: 'Xanh đậm', stock: 50, isActive: true },
      ]
    },
    {
      title: 'Đầm Hoa Nhí Đi Biển Dáng Xòe Điệu Đà',
      brand: 'K&K Fashion',
      categoryId: catVayDam._id,
      sellingPrice: 280000,
      originalPrice: 380000,
      totalStock: 100,
      gender: 'women',
      status: ProductStatus.ACTIVE,
      slug: 'dam-hoa-nhi-di-bien-' + Date.now(),
      images: [
        {
          url: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=800',
          isMain: true,
        },
      ],
      description: 'Đầm xòe hoa nhí chất liệu voan mát mẻ, phù hợp đi chơi, đi dạo.',
      variants: [
        { size: 'Freesize', color: 'Hoa vàng', stock: 100, isActive: true },
      ]
    },
  ]);

  console.log('Seeding Done!');
  console.log('----------------------------------------------------');
  console.log('Test Accounts:');
  console.log('Admin    : admin@gmail.com / 123456');
  console.log('Customer : customer@gmail.com / 123456');
  console.log('----------------------------------------------------');

  await app.close();
  process.exit(0);
}

void bootstrap();
