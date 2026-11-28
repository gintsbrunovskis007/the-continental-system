import { Test, TestingModule } from '@nestjs/testing';
import { RoomAmenitysService } from './room-amenitys.service.js';

describe('RoomAmenitysService', () => {
  let service: RoomAmenitysService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [RoomAmenitysService],
    }).compile();

    service = module.get<RoomAmenitysService>(RoomAmenitysService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
