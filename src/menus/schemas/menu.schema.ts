import { z } from 'zod';

// ปรับหมวดหมู่อาหารให้ตรงกับรายการที่กำหนดไว้ในใบงานที่ 2 ของคุณ
export const MenuCategorySchema = z.enum([
  'main',
  'noodle',
  'snack',
  'drink',
  'dessert',
]);

const BaseMenuSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'ต้องระบุชื่อเมนูอาหาร')
    .max(120, 'ชื่อเมนูต้องไม่เกิน 120 อักขระ'),
  shop: z
    .string()
    .trim()
    .min(1, 'ต้องระบุชื่อร้านค้า')
    .max(60, 'ชื่อร้านค้าต้องไม่เกิน 60 อักขระ'),
  category: MenuCategorySchema,
  price: z
    .number()
    .int('ราคาต้องเป็นจำนวนเต็ม')
    .min(10, 'ราคาต้องตั้งแต่ 10 บาทขึ้นไป')
    .max(500, 'ราคาต้องไม่เกิน 500 บาท'),
  spicyLevel: z
    .number()
    .int('ระดับความเผ็ดต้องเป็นจำนวนเต็ม')
    .min(0, 'ระดับความเผ็ดต้องอยู่ระหว่าง 0 ถึง 5')
    .max(5, 'ระดับความเผ็ดต้องอยู่ระหว่าง 0 ถึง 5'),
});

// กฎข้ามเขตข้อมูล: หาก category เป็น 'drink' หรือ 'dessert' ค่า spicyLevel ต้องเป็น 0 เท่านั้น
export const CreateMenuSchema = BaseMenuSchema.refine(
  (data) =>
    !((data.category === 'drink' || data.category === 'dessert') &&
      data.spicyLevel !== 0),
  {
    message:
      "เมนูประเภท 'drink' หรือ 'dessert' ต้องมีระดับความเผ็ด (spicyLevel) เป็น 0 เท่านั้น",
    path: ['spicyLevel'],
  },
);

export const UpdateMenuSchema = BaseMenuSchema.partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
  })
  .refine(
    (data) =>
      !(
        (data.category === 'drink' || data.category === 'dessert') &&
        data.spicyLevel !== undefined &&
        data.spicyLevel !== 0
      ),
    {
      message:
        "เมนูประเภท 'drink' หรือ 'dessert' ต้องมีระดับความเผ็ด (spicyLevel) เป็น 0 เท่านั้น",
      path: ['spicyLevel'],
    },
  );

export const QueryMenusSchema = z.object({
  category: MenuCategorySchema.optional(),
  maxPrice: z.preprocess(
    (v) => (v === '' ? undefined : v),
    z.coerce
      .number()
      .int('maxPrice ต้องเป็นจำนวนเต็ม')
      .min(0, 'maxPrice ต้องตั้งแต่ 0 ขึ้นไป')
      .optional(),
  ),
  page: z.coerce
    .number()
    .int('page ต้องเป็นจำนวนเต็ม')
    .min(1, 'page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป')
    .default(1),
  limit: z.coerce
    .number()
    .int('limit ต้องเป็นจำนวนเต็ม')
    .min(1, 'limit ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป')
    .max(50, 'limit ต้องไม่เกิน 50')
    .default(10),
});

export const SearchMenusSchema = z.object({
  q: z
    .string({ error: 'ต้องระบุคำค้น q ใน Query String' })
    .trim()
    .min(1, 'ต้องระบุคำค้น q ใน Query String'),
});

export type CreateMenuDto = z.infer<typeof CreateMenuSchema>;
export type UpdateMenuDto = z.infer<typeof UpdateMenuSchema>;
export type QueryMenusDto = z.infer<typeof QueryMenusSchema>;
export type SearchMenusDto = z.infer<typeof SearchMenusSchema>;