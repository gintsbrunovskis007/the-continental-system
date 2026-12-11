import { Test, TestingModule } from '@nestjs/testing';
import { HotelServicesController } from './hotel-services.controller.js';
import { HotelServicesService } from './hotel-services.service.js';

describe('HotelServicesController', () => {
  let controller: HotelServicesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HotelServicesController],
      providers: [{ provide: HotelServicesService, useValue: {} }],
    }).compile();

    controller = module.get<HotelServicesController>(HotelServicesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
