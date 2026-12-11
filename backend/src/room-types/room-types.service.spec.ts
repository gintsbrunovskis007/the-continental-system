import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { RoomTypesService } from './room-types.service.js';
import { RoomType } from './entities/room-type.entity.js';
import { RoomAmenity } from '../room-amenities/entities/room-amenity.entity.js';

describe('RoomTypesService', () => {
  let service: RoomTypesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RoomTypesService,
        { provide: getRepositoryToken(RoomType), useValue: {} },
        { provide: getRepositoryToken(RoomAmenity), useValue: {} },
      ],
    }).compile();

    service = module.get<RoomTypesService>(RoomTypesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
