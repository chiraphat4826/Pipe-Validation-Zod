import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  CreateBookingDto,
  UpdateBookingDto,
} from './schemas/booking.schema.js';

export interface Booking extends CreateBookingDto {
  id: number;
}

@Injectable()
export class BookingsService {
  private bookings: Booking[] = [
    {
      id: 1,
      room: 'R301',
      bookedBy: 'Chiraphat Jaipromma',
      date: '2026-12-15',
      startHour: 10,
      hours: 2,
    },
    {
      id: 2,
      room: 'R401',
      bookedBy: 'สมชาย ใจดี',
      date: '2026-12-16',
      startHour: 13,
      hours: 3,
    },
  ];
  private nextId = 3;

  findAll(
    room: string | undefined,
    date: string | undefined,
    page: number,
    limit: number,
  ) {
    let filtered = this.bookings;

    if (room) {
      filtered = filtered.filter((item) => item.room === room);
    }
    if (date) {
      filtered = filtered.filter((item) => item.date === date);
    }

    const total = filtered.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const start = (page - 1) * limit;
    const data = filtered.slice(start, start + limit);

    return {
      data,
      meta: { page, limit, total, totalPages },
    };
  }

  search(q: string) {
    const keyword = q.toLowerCase();
    return this.bookings.filter(
      (item) =>
        item.bookedBy.toLowerCase().includes(keyword) ||
        item.room.toLowerCase().includes(keyword),
    );
  }

  findOne(id: number): Booking {
    const item = this.bookings.find((b) => b.id === id);
    if (!item) {
      throw new NotFoundException(`ไม่พบรายการจองรหัส ${id}`);
    }
    return item;
  }

  create(dto: CreateBookingDto): Booking {
    const newItem: Booking = {
      id: this.nextId++,
      ...dto,
    };
    this.bookings.push(newItem);
    return newItem;
  }

  update(id: number, dto: UpdateBookingDto): Booking {
    const existing = this.findOne(id);
    const updated: Booking = { ...existing, ...dto };

    if (updated.startHour + updated.hours > 20) {
      throw new BadRequestException({
        statusCode: 400,
        message: 'ข้อมูลที่ส่งมาไม่ถูกต้อง',
        errors: [
          {
            field: 'hours',
            message: 'เวลาสิ้นสุดการจอง (startHour + hours) ต้องไม่เกิน 20 นาฬิกา',
          },
        ],
      });
    }

    const index = this.bookings.findIndex((b) => b.id === id);
    this.bookings[index] = updated;
    return updated;
  }

  remove(id: number): void {
    const index = this.bookings.findIndex((b) => b.id === id);
    if (index === -1) {
      throw new NotFoundException(`ไม่พบรายการจองรหัส ${id}`);
    }
    this.bookings.splice(index, 1);
  }
}