import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type UserDocument = User & Document;

export enum UserRole {
  CUSTOMER = 'customer',
  ADMIN = 'admin',
}

export enum UserStatus {
  ACTIVE = 'active',
  LOCKED = 'locked',
  PENDING = 'pending',
}

@Schema({ timestamps: true, collection: 'users' })
export class User {
  _id: Types.ObjectId;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  @Prop({ sparse: true, trim: true })
  phone: string;

  @Prop({ select: false })
  password: string;

  @Prop({ required: true, trim: true })
  fullName: string;

  @Prop({ default: '' })
  avatar: string;

  @Prop({ enum: UserRole, default: UserRole.CUSTOMER })
  role: UserRole;

  @Prop({ enum: UserStatus, default: UserStatus.ACTIVE })
  status: UserStatus;

  @Prop()
  googleId: string;

  @Prop({ select: false })
  refreshToken: string;

  @Prop({ select: false })
  resetPasswordOtp: string;

  @Prop({ select: false })
  resetPasswordExpires: Date;

  @Prop()
  lastLoginAt: Date;

  createdAt: Date;
  updatedAt: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

// Indexes (email unique index is defined on @Prop)
UserSchema.index({ role: 1 });
UserSchema.index({ status: 1 });
UserSchema.index({ googleId: 1 });
