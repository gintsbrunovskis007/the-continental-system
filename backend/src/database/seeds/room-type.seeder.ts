import type { EntityManager } from 'typeorm';
import { RoomType } from '../../room-types/entities/room-type.entity.js';
import { RoomTypeName } from '../../room-types/enums/room-type-name.enum.js';
import type { RoomAmenity } from '../../room-amenities/entities/room-amenity.entity.js';

type SeedRoomType = {
  name: RoomTypeName;
  maxOccupancy: number;
  basePrice: number;
  roomAmenities: string[];
};

export async function seedRoomTypes(
  manager: EntityManager,
  roomAmenities: RoomAmenity[],
): Promise<RoomType[]> {
  const roomTypes: SeedRoomType[] = [
    {
      name: RoomTypeName.SINGLE,
      maxOccupancy: 1,
      basePrice: 79,
      roomAmenities: ['Wi-Fi', 'Flat-Screen TV', 'Work Desk', 'Hair Dryer'],
    },
    {
      name: RoomTypeName.DOUBLE,
      maxOccupancy: 2,
      basePrice: 109,
      roomAmenities: [
        'Wi-Fi',
        'Air Conditioning',
        'Flat-Screen TV',
        'Minibar',
        'In-Room Safe',
        'Work Desk',
        'Hair Dryer',
      ],
    },
    {
      name: RoomTypeName.TWIN,
      maxOccupancy: 2,
      basePrice: 119,
      roomAmenities: [
        'Wi-Fi',
        'Air Conditioning',
        'Flat-Screen TV',
        'Work Desk',
        'Hair Dryer',
      ],
    },
    {
      name: RoomTypeName.FAMILY,
      maxOccupancy: 4,
      basePrice: 179,
      roomAmenities: [
        'Wi-Fi',
        'Air Conditioning',
        'Flat-Screen TV',
        'Minibar',
        'In-Room Safe',
        'Bathtub',
        'Hair Dryer',
      ],
    },
    {
      name: RoomTypeName.DELUXE,
      maxOccupancy: 2,
      basePrice: 199,
      roomAmenities: [
        'Wi-Fi',
        'Air Conditioning',
        'Flat-Screen TV',
        'Minibar',
        'In-Room Safe',
        'Coffee Machine',
        'Work Desk',
        'Bathtub',
        'Balcony',
      ],
    },
    {
      name: RoomTypeName.JUNIOR_SUITE,
      maxOccupancy: 3,
      basePrice: 249,
      roomAmenities: [
        'Wi-Fi',
        'Air Conditioning',
        'Flat-Screen TV',
        'Minibar',
        'In-Room Safe',
        'Coffee Machine',
        'Work Desk',
        'Bathtub',
        'Balcony',
      ],
    },
    {
      name: RoomTypeName.SUITE,
      maxOccupancy: 4,
      basePrice: 329,
      roomAmenities: [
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
      ],
    },
    {
      name: RoomTypeName.PENTHOUSE_SUITE,
      maxOccupancy: 6,
      basePrice: 799,
      roomAmenities: [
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
      ],
    },
  ];

  const roomAmenitiesByName = new Map(
    roomAmenities.map((roomAmenity) => [roomAmenity.name, roomAmenity]),
  );

  const seeded: RoomType[] = [];

  for (const seed of roomTypes) {
    let roomType = await manager.findOne(RoomType, {
      where: { name: seed.name },
    });

    if (!roomType) {
      roomType = manager.create(RoomType, {
        name: seed.name,
        maxOccupancy: seed.maxOccupancy,
        basePrice: seed.basePrice,
      });
    }

    roomType.roomAmenities = seed.roomAmenities
      .map((name) => roomAmenitiesByName.get(name))
      .filter((roomAmenity): roomAmenity is RoomAmenity => !!roomAmenity);

    seeded.push(await manager.save(roomType));
  }

  return seeded;
}
