import type { EntityManager } from 'typeorm';
import { HotelService } from '../../hotel-services/entities/hotel-service.entity.js';

type SeedHotelService = Pick<HotelService, 'name' | 'price'>;

export async function seedHotelServices(
  manager: EntityManager,
): Promise<HotelService[]> {
  const hotelServices: SeedHotelService[] = [
    { name: 'Breakfast', price: 18.5 },
    { name: 'Airport Shuttle', price: 45 },
    { name: 'Spa Access', price: 35 },
    { name: 'Room Service', price: 12 },
    { name: 'Laundry Service', price: 15 },
    { name: 'Secure Parking', price: 10 },
  ];

  const seeded: HotelService[] = [];

  for (const seed of hotelServices) {
    let hotelService = await manager.findOne(HotelService, {
      where: { name: seed.name },
    });

    if (!hotelService) {
      hotelService = manager.create(HotelService, seed);
    }

    seeded.push(await manager.save(hotelService));
  }

  return seeded;
}
