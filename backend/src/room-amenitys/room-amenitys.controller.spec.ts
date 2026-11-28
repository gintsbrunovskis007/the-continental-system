import { Test, TestingModule } from '@nestjs/testing';
import { RoomAmenitysController } from './room-amenitys.controller.js';
import { RoomAmenitysService } from './room-amenitys.service.js';

describe('RoomAmenitysController', () => {
  let controller: RoomAmenitysController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RoomAmenitysController],
      providers: [RoomAmenitysService],
    }).compile();

    controller = module.get<RoomAmenitysController>(RoomAmenitysController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
