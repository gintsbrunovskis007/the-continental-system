import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { RoomAmenitiesService } from './room-amenities.service.js';
import { RoomAmenity } from './entities/room-amenity.entity.js';

describe('RoomAmenitiesService', () => {
  let service: RoomAmenitiesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RoomAmenitiesService,
        { provide: getRepositoryToken(RoomAmenity), useValue: {} },
      ],
    }).compile();

    service = module.get<RoomAmenitiesService>(RoomAmenitiesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
