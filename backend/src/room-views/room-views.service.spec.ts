import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { RoomViewsService } from './room-views.service.js';
import { RoomView } from './entities/room-view.entity.js';

describe('RoomViewsService', () => {
  let service: RoomViewsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RoomViewsService,
        { provide: getRepositoryToken(RoomView), useValue: {} },
      ],
    }).compile();

    service = module.get<RoomViewsService>(RoomViewsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
