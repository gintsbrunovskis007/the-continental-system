import { Test, TestingModule } from '@nestjs/testing';
import { RoomViewsController } from './room-views.controller.js';
import { RoomViewsService } from './room-views.service.js';

describe('RoomViewsController', () => {
  let controller: RoomViewsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RoomViewsController],
      providers: [{ provide: RoomViewsService, useValue: {} }],
    }).compile();

    controller = module.get<RoomViewsController>(RoomViewsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
