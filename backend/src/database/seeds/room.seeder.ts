import type { EntityManager } from 'typeorm';
import { Room } from '../../rooms/entities/room.entity.js';
import { RoomType } from '../../room-types/entities/room-type.entity.js';
import { RoomTypeName } from '../../room-types/enums/room-type-name.enum.js';
import { RoomView } from '../../room-views/entities/room-view.entity.js';
import type { Hotel } from '../../hotels/entities/hotel.entity.js';

type SeedRoom = {
  hotel: string;
  number: number;
  roomType: RoomTypeName;
  priceAdjustment: number;
  roomViews: string[];
};

export async function seedRooms(
  manager: EntityManager,
  hotels: Hotel[],
  roomTypes: RoomType[],
  roomViews: RoomView[],
): Promise<Room[]> {
  const rooms: SeedRoom[] = [
    {
      hotel: 'The Continental Moscow',
      number: 101,
      roomType: RoomTypeName.SINGLE,
      priceAdjustment: 0,
      roomViews: ['City View'],
    },
    {
      hotel: 'The Continental Moscow',
      number: 102,
      roomType: RoomTypeName.DOUBLE,
      priceAdjustment: 10,
      roomViews: ['City View', 'Courtyard View'],
    },
    {
      hotel: 'The Continental Moscow',
      number: 201,
      roomType: RoomTypeName.DELUXE,
      priceAdjustment: 25,
      roomViews: ['City View'],
    },
    {
      hotel: 'The Continental Moscow',
      number: 301,
      roomType: RoomTypeName.SUITE,
      priceAdjustment: 40,
      roomViews: ['City View', 'Garden View'],
    },
    {
      hotel: 'The Continental Moscow',
      number: 401,
      roomType: RoomTypeName.PENTHOUSE_SUITE,
      priceAdjustment: 100,
      roomViews: ['City View', 'Mountain View'],
    },
    {
      hotel: 'The Continental Riga',
      number: 101,
      roomType: RoomTypeName.TWIN,
      priceAdjustment: 0,
      roomViews: ['City View'],
    },
    {
      hotel: 'The Continental Riga',
      number: 102,
      roomType: RoomTypeName.FAMILY,
      priceAdjustment: 15,
      roomViews: ['Courtyard View'],
    },
    {
      hotel: 'The Continental Riga',
      number: 201,
      roomType: RoomTypeName.JUNIOR_SUITE,
      priceAdjustment: 20,
      roomViews: ['City View', 'Garden View'],
    },
    {
      hotel: 'The Continental Riga',
      number: 301,
      roomType: RoomTypeName.SUITE,
      priceAdjustment: 35,
      roomViews: ['Sea View', 'City View'],
    },
    {
      hotel: 'The Continental Riga',
      number: 401,
      roomType: RoomTypeName.PENTHOUSE_SUITE,
      priceAdjustment: 120,
      roomViews: ['Sea View', 'City View', 'Pool View'],
    },
  ];

  const hotelsByName = new Map(hotels.map((hotel) => [hotel.name, hotel]));
  const roomTypesByName = new Map(
    roomTypes.map((roomType) => [roomType.name, roomType]),
  );
  const roomViewsByName = new Map(
    roomViews.map((roomView) => [roomView.name, roomView]),
  );

  const seeded: Room[] = [];

  for (const seed of rooms) {
    const hotel = hotelsByName.get(seed.hotel);
    const roomType = roomTypesByName.get(seed.roomType);

    if (!hotel || !roomType) {
      continue;
    }

    let room = await manager.findOne(Room, {
      where: { number: seed.number, hotel: { id: hotel.id } },
    });

    if (!room) {
      room = manager.create(Room, {
        number: seed.number,
        priceAdjustment: seed.priceAdjustment,
      });
    }

    room.hotel = hotel;
    room.roomType = roomType;
    room.roomViews = seed.roomViews
      .map((name) => roomViewsByName.get(name))
      .filter((roomView): roomView is RoomView => !!roomView);

    seeded.push(await manager.save(room));
  }

  return seeded;
}
