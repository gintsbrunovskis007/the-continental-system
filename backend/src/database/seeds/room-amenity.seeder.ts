import type { EntityManager } from 'typeorm';
import { RoomAmenity } from '../../room-amenities/entities/room-amenity.entity.js';

const roomAmenityNames = [
  'Wi-Fi',
  'Air Conditioning',
  'Flat-Screen TV',
  'Minibar',
  'In-Room Safe',
  'Coffee Machine',
  'Work Desk',
  'Bathtub',
  'Balcony',
  'Hair Dryer',
];

export async function seedRoomAmenitys(
  manager: EntityManager,
): Promise<RoomAmenity[]> {
  const seeded: RoomAmenity[] = [];

  for (const name of roomAmenityNames) {
    let roomAmenity = await manager.findOne(RoomAmenity, { where: { name } });

    if (!roomAmenity) {
      roomAmenity = manager.create(RoomAmenity, { name });
    }

    seeded.push(await manager.save(roomAmenity));
  }

  return seeded;
}
