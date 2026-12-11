import type { EntityManager } from 'typeorm';
import { Hotel } from '../../hotels/entities/hotel.entity.js';

type SeedHotel = Pick<
  Hotel,
  'name' | 'country' | 'city' | 'address' | 'email' | 'phoneNumber'
>;

export async function seedHotels(manager: EntityManager): Promise<Hotel[]> {
  const hotels: SeedHotel[] = [
    {
      name: 'The Continental Moscow',
      country: 'RU',
      city: 'Moscow',
      address: 'Tverskaya Street 12',
      email: 'moscow@thecontinental.com',
      phoneNumber: '+74951234567',
    },
    {
      name: 'The Continental Riga',
      country: 'LV',
      city: 'Riga',
      address: 'Brivibas Boulevard 45',
      email: 'riga@thecontinental.com',
      phoneNumber: '+37167123456',
    },
  ];

  const seeded: Hotel[] = [];

  for (const seed of hotels) {
    let hotel = await manager.findOne(Hotel, { where: { email: seed.email } });

    if (!hotel) {
      hotel = manager.create(Hotel, seed);
    }

    seeded.push(await manager.save(hotel));
  }

  return seeded;
}
