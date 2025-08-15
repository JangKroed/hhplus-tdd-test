import { Test, TestingModule } from '@nestjs/testing';
import { PointController } from './point.controller';
import { UserPointTable } from '../database/userpoint.table';
import { PointHistoryTable } from '../database/pointhistory.table';
import { TransactionType } from './point.model';
import { BadRequestException } from '@nestjs/common';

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

  describe('history', () => {
    it('should return history', async () => {
      const userId = '1';
      const history = await controller.history(userId);
      expect(history).toEqual([]);
    });

    it('should point charge history', async () => {
      const userId = '1';
      const now = Date.now();
      jest.spyOn(Date, 'now').mockReturnValue(now);

      await controller.charge(userId, { amount: 100 });
      const history = await controller.history(userId);
      expect(history).toEqual([
        {
          id: 1,
          amount: 100,
          type: TransactionType.CHARGE,
          timeMillis: now,
          userId: Number.parseInt(userId),
        },
      ]);
    });
  });

  describe('charge', () => {
    it('should throw error if amount is not a positive number', async () => {
      const userId = '1';
      await expect(controller.charge(userId, { amount: -1 })).rejects.toThrow(
        new BadRequestException('포인트는 0보다 큰 값이어야 합니다.'),
      );
    });

    it('charge point', async () => {
      const userId = '1';
      const point = await controller.charge(userId, { amount: 100 });
      expect(point).toEqual({
        id: 1,
        point: 100,
        updateMillis: Date.now(),
      });
    });
  });

  describe('use', () => {
    it('should throw error if amount is not a positive number', async () => {
      const userId = '1';
      await expect(controller.use(userId, { amount: -1 })).rejects.toThrow(
        new BadRequestException('포인트는 0보다 큰 값이어야 합니다.'),
      );
    });

    it('should throw error if amount is greater than point', async () => {
      const userId = '1';
      await expect(controller.use(userId, { amount: 100 })).rejects.toThrow(
        new BadRequestException('포인트가 부족합니다.'),
      );
    });

    it('use point', async () => {
      const userId = '1';
      await controller.charge(userId, { amount: 100 });
      const point = await controller.use(userId, { amount: 100 });
      expect(point).toEqual({
        id: 1,
        point: 0,
        updateMillis: Date.now(),
      });
    });
  });
});
