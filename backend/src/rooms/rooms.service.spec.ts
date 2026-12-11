import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { RoomsService } from './rooms.service.js';
import { Room } from './entities/room.entity.js';
import { Hotel } from '../hotels/entities/hotel.entity.js';
import { RoomType } from '../room-types/entities/room-type.entity.js';
import { RoomView } from '../room-views/entities/room-view.entity.js';

describe('RoomsService', () => {
  let service: RoomsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RoomsService,
        { provide: getRepositoryToken(Room), useValue: {} },
        { provide: getRepositoryToken(Hotel), useValue: {} },
        { provide: getRepositoryToken(RoomType), useValue: {} },
        { provide: getRepositoryToken(RoomView), useValue: {} },
      ],
    }).compile();

    service = module.get<RoomsService>(RoomsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
