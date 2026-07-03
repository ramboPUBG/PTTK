import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Cart, CartDocument } from './schemas/cart.schema';
import { AddToCartDto, UpdateCartItemDto } from './dto/cart.dto';

@Injectable()
export class CartService {
  constructor(@InjectModel(Cart.name) private cartModel: Model<CartDocument>) {}

  async getCart(userId: string) {
    let cart = await this.cartModel
      .findOne({ userId: new Types.ObjectId(userId) })
      .populate({
        path: 'items.productId',
      });

    if (!cart) {
      cart = await this.cartModel.create({
        userId: new Types.ObjectId(userId),
        items: [],
      });
    }

    return {
      itemsGroups: [
        {
          sellerId: {
            _id: 'default-shop-id',
            fullName: 'Fashion Shop',
          },
          items: cart.items.map((item: any) => ({
            _id: item._id,
            productId: item.productId,
            size: item.size,
            color: item.color,
            quantity: item.quantity,
          })),
        },
      ],
    };
  }

  async addItem(userId: string, addToCartDto: AddToCartDto) {
    const { productId, size, color, quantity } = addToCartDto;

    let cart = await this.cartModel.findOne({
      userId: new Types.ObjectId(userId),
    });

    if (!cart) {
      cart = new this.cartModel({
        userId: new Types.ObjectId(userId),
        items: [],
      });
    }

    const existingItemIndex = cart.items.findIndex(
      (item) =>
        item.productId.toString() === productId &&
        item.size === size &&
        item.color === color,
    );

    if (existingItemIndex > -1) {
      cart.items[existingItemIndex].quantity += quantity || 1;
    } else {
      cart.items.push({
        productId: new Types.ObjectId(productId),
        size,
        color,
        quantity: quantity || 1,
      });
    }

    await cart.save();
    return this.getCart(userId);
  }

  async updateItemQuantity(
    userId: string,
    itemId: string,
    updateDto: UpdateCartItemDto,
  ) {
    const cart = await this.cartModel.findOne({
      userId: new Types.ObjectId(userId),
    });

    if (!cart) {
      throw new NotFoundException('Cart not found');
    }

    const item = cart.items.find((item: any) => item._id.toString() === itemId);

    if (!item) {
      throw new NotFoundException('Item not found in cart');
    }

    item.quantity = updateDto.quantity;
    await cart.save();

    return this.getCart(userId);
  }

  async removeItem(userId: string, itemId: string) {
    const cart = await this.cartModel.findOne({
      userId: new Types.ObjectId(userId),
    });

    if (!cart) {
      throw new NotFoundException('Cart not found');
    }

    cart.items = cart.items.filter(
      (item: any) => item._id.toString() !== itemId,
    );
    await cart.save();

    return { success: true };
  }

  async clearCart(userId: string) {
    const cart = await this.cartModel.findOne({
      userId: new Types.ObjectId(userId),
    });

    if (cart) {
      cart.items = [];
      await cart.save();
    }

    return { success: true };
  }
}
