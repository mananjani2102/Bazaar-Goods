import mongoose, { Model, Schema, Types } from 'mongoose';
import type { RevenueEntryType } from '@/types';

export interface IRevenueEntry {
  order: Types.ObjectId;
  type: RevenueEntryType;
  amount: number;
  createdAt: Date;
  updatedAt: Date;
}

const RevenueEntrySchema = new Schema<IRevenueEntry>(
  {
    order: {
      type: Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
    },
    type: {
      type: String,
      enum: ['SALE', 'REFUND'],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

RevenueEntrySchema.index({ createdAt: 1 });
RevenueEntrySchema.index({ order: 1, type: 1 }, { unique: true });

export const RevenueEntry: Model<IRevenueEntry> =
  (mongoose.models.RevenueEntry as Model<IRevenueEntry> | undefined) ||
  mongoose.model<IRevenueEntry>('RevenueEntry', RevenueEntrySchema);

export default RevenueEntry;
