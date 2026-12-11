import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { HotelServicesService } from './hotel-services.service.js';
import { HotelService } from './entities/hotel-service.entity.js';

describe('HotelServicesService', () => {
  let service: HotelServicesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HotelServicesService,
        { provide: getRepositoryToken(HotelService), useValue: {} },
      ],
    }).compile();

    service = module.get<HotelServicesService>(HotelServicesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
