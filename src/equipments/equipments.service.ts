import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  CreateEquipmentDto,
  UpdateEquipmentDto,
} from './schemas/equipment.schema.js';

export interface Equipment extends CreateEquipmentDto {
  id: number;
}

@Injectable()
export class EquipmentsService {
  private equipments: Equipment[] = [
    {
      id: 1,
      name: 'กล้อง Canon EOS R6',
      category: 'camera',
      status: 'available',
      pricePerDay: 900,
      year: 2565,
    },
    {
      id: 2,
      name: 'ไมโครโฟน Rode NT1',
      category: 'audio',
      status: 'repair',
      pricePerDay: 0,
      year: 2563,
    },
  ];
  private nextId = 3;

  findAll(category: string | undefined, page: number, limit: number) {
    const filtered = category
      ? this.equipments.filter((item) => item.category === category)
      : this.equipments;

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
    return this.equipments.filter(
      (item) =>
        item.name.toLowerCase().includes(keyword) ||
        item.category.toLowerCase().includes(keyword),
    );
  }

  findOne(id: number): Equipment {
    const item = this.equipments.find((eq) => eq.id === id);
    if (!item) {
      throw new NotFoundException(`ไม่พบอุปกรณ์รหัส ${id}`);
    }
    return item;
  }

  create(dto: CreateEquipmentDto): Equipment {
    const newItem: Equipment = {
      id: this.nextId++,
      ...dto,
    };
    this.equipments.push(newItem);
    return newItem;
  }

  update(id: number, dto: UpdateEquipmentDto): Equipment {
    const existing = this.findOne(id);
    const updated: Equipment = { ...existing, ...dto };

    if (updated.status === 'repair' && updated.pricePerDay !== 0) {
      throw new BadRequestException({
        statusCode: 400,
        message: 'ข้อมูลที่ส่งมาไม่ถูกต้อง',
        errors: [
          {
            field: 'pricePerDay',
            message: "หากสถานะเป็น 'repair' ราคาเช่าต่อวัน (pricePerDay) ต้องเป็น 0 เท่านั้น",
          },
        ],
      });
    }

    const index = this.equipments.findIndex((eq) => eq.id === id);
    this.equipments[index] = updated;
    return updated;
  }

  remove(id: number): void {
    const index = this.equipments.findIndex((eq) => eq.id === id);
    if (index === -1) {
      throw new NotFoundException(`ไม่พบอุปกรณ์รหัส ${id}`);
    }
    this.equipments.splice(index, 1);
  }
}