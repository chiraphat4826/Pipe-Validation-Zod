import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { CreateMenuDto, UpdateMenuDto } from './schemas/menu.schema.js';

export interface Menu extends CreateMenuDto {
  id: number;
}

@Injectable()
export class MenusService {
  private menus: Menu[] = [
    {
      id: 1,
      name: 'ข้าวกะเพราไก่ไข่ดาว',
      shop: 'ครัวป้าแดง',
      category: 'main',
      price: 55,
      spicyLevel: 3,
    },
    {
      id: 2,
      name: 'ชาเขียวเย็น',
      shop: 'ร้านน้ำหน้ามอ',
      category: 'drink',
      price: 30,
      spicyLevel: 0,
    },
  ];
  private nextId = 3;

  findAll(
    category: string | undefined,
    maxPrice: number | undefined,
    page: number,
    limit: number,
  ) {
    let filtered = this.menus;

    if (category) {
      filtered = filtered.filter((item) => item.category === category);
    }
    if (maxPrice !== undefined) {
      filtered = filtered.filter((item) => item.price <= maxPrice);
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
    return this.menus.filter(
      (item) =>
        item.name.toLowerCase().includes(keyword) ||
        item.shop.toLowerCase().includes(keyword),
    );
  }

  findOne(id: number): Menu {
    const item = this.menus.find((m) => m.id === id);
    if (!item) {
      throw new NotFoundException(`ไม่พบเมนูรหัส ${id}`);
    }
    return item;
  }

  create(dto: CreateMenuDto): Menu {
    const newItem: Menu = {
      id: this.nextId++,
      ...dto,
    };
    this.menus.push(newItem);
    return newItem;
  }

  update(id: number, dto: UpdateMenuDto): Menu {
    const existing = this.findOne(id);
    const updated: Menu = { ...existing, ...dto };

    if (
      (updated.category === 'drink' || updated.category === 'dessert') &&
      updated.spicyLevel !== 0
    ) {
      throw new BadRequestException({
        statusCode: 400,
        message: 'ข้อมูลที่ส่งมาไม่ถูกต้อง',
        errors: [
          {
            field: 'spicyLevel',
            message:
              "เมนูประเภท 'drink' หรือ 'dessert' ต้องมีระดับความเผ็ด (spicyLevel) เป็น 0 เท่านั้น",
          },
        ],
      });
    }

    const index = this.menus.findIndex((m) => m.id === id);
    this.menus[index] = updated;
    return updated;
  }

  remove(id: number): void {
    const index = this.menus.findIndex((m) => m.id === id);
    if (index === -1) {
      throw new NotFoundException(`ไม่พบเมนูรหัส ${id}`);
    }
    this.menus.splice(index, 1);
  }
}