import { Controller, Get, Inject } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection, Types } from 'mongoose';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    @InjectConnection() private readonly connection: Connection,
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('migrate')
  async runMigration() {
    try {
      const collections = [
        'carts', 'categories', 'conversations', 'messages', 'notifications',
        'orders', 'reviews', 'addresses', 'vouchers', 'wallets', 'withdrawals'
      ];
      const results: any = {};
      let totalUpdated = 0;

      for (const colName of collections) {
        const collection = this.connection.collection(colName);
        const docs = await collection.find({}).toArray();
        let updatedCount = 0;

        for (const doc of docs) {
          let updateDoc: any = {};
          // Check top-level keys
          for (const key of Object.keys(doc)) {
            if (typeof doc[key] === 'string' && Types.ObjectId.isValid(doc[key])) {
              updateDoc[key] = new Types.ObjectId(doc[key]);
            } else if (Array.isArray(doc[key])) {
              // Convert arrays of ObjectIds (like participants)
              let hasChanges = false;
              const newArr = doc[key].map((item: any) => {
                if (typeof item === 'string' && Types.ObjectId.isValid(item)) {
                  hasChanges = true;
                  return new Types.ObjectId(item);
                }
                return item;
              });
              if (hasChanges) {
                updateDoc[key] = newArr;
              }
            } else if (doc[key] && typeof doc[key] === 'object' && !Array.isArray(doc[key]) && !(doc[key] instanceof Types.ObjectId) && !(doc[key] instanceof Date)) {
               // Check nested objects (like order items with bookId)
               let hasChanges = false;
               const newObj = { ...doc[key] };
               for (const subKey of Object.keys(newObj)) {
                 if (typeof newObj[subKey] === 'string' && Types.ObjectId.isValid(newObj[subKey])) {
                   newObj[subKey] = new Types.ObjectId(newObj[subKey]);
                   hasChanges = true;
                 }
               }
               if (hasChanges) {
                 updateDoc[key] = newObj;
               }
            }
          }
          
          // Special case for cart items array
          if (colName === 'carts' && Array.isArray(doc.items)) {
             let hasChanges = false;
             const newItems = doc.items.map((item: any) => {
               if (typeof item.bookId === 'string' && Types.ObjectId.isValid(item.bookId)) {
                 hasChanges = true;
                 return { ...item, bookId: new Types.ObjectId(item.bookId) };
               }
               return item;
             });
             if (hasChanges) {
               updateDoc.items = newItems;
             }
          }
          // Special case for order items array
          if (colName === 'orders' && Array.isArray(doc.items)) {
             let hasChanges = false;
             const newItems = doc.items.map((item: any) => {
               if (typeof item.bookId === 'string' && Types.ObjectId.isValid(item.bookId)) {
                 hasChanges = true;
                 return { ...item, bookId: new Types.ObjectId(item.bookId) };
               }
               return item;
             });
             if (hasChanges) {
               updateDoc.items = newItems;
             }
          }

          if (Object.keys(updateDoc).length > 0) {
            await collection.updateOne({ _id: doc._id }, { $set: updateDoc });
            updatedCount++;
            totalUpdated++;
          }
        }
        results[colName] = updatedCount;
      }

      return { success: true, message: `Migrated ${totalUpdated} documents`, details: results };
    } catch (e: any) {
      return { success: false, error: e.message, stack: e.stack };
    }
  }
}
