import type { EntityManager } from 'typeorm';
import { RoomView } from '../../room-views/entities/room-view.entity.js';

const roomViewNames = [
  'City View',
  'Sea View',
  'Garden View',
  'Mountain View',
  'Pool View',
  'Courtyard View',
];

export async function seedRoomViews(
  manager: EntityManager,
): Promise<RoomView[]> {
  const seeded: RoomView[] = [];

  for (const name of roomViewNames) {
    let roomView = await manager.findOne(RoomView, { where: { name } });

    if (!roomView) {
      roomView = manager.create(RoomView, { name });
    }

    seeded.push(await manager.save(roomView));
  }

  return seeded;
}
