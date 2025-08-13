import { Test, TestingModule } from '@nestjs/testing';
import { PointController } from './point.controller';
import { UserPointTable } from '../database/userpoint.table';
import { PointHistoryTable } from '../database/pointhistory.table';

describe('PointController', () => {
  let controller: PointController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PointController],
      providers: [UserPointTable, PointHistoryTable],
    }).compile();

    controller = module.get<PointController>(PointController);
  });

  describe('point', () => {
    it('should throw error if id is not a number', async () => {
      const userId = '-1';
      await expect(controller.point(userId)).rejects.toThrow(
        '올바르지 않은 ID 값 입니다.',
      );
    });

    it('should return point', async () => {
      const now = Date.now();
      jest.spyOn(Date, 'now').mockReturnValue(now);

      const userId = '1';
      const point = await controller.point(userId);
      expect(point).toEqual({
        id: 1,
        point: 0,
        updateMillis: now,
      });
    });
  });
});
