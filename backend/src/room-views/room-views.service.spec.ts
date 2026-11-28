import { Test, TestingModule } from '@nestjs/testing';
import { RoomViewsService } from './room-views.service.js';

describe('RoomViewsService', () => {
  let service: RoomViewsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [RoomViewsService],
    }).compile();

    service = module.get<RoomViewsService>(RoomViewsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
