import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Patch,
  ValidationPipe,
} from '@nestjs/common';
import { PointHistory, TransactionType, UserPoint } from './point.model';
import { UserPointTable } from '../database/userpoint.table';
import { PointHistoryTable } from '../database/pointhistory.table';
import { PointBody as PointDto } from './point.dto';

@Controller('/point')
export class PointController {
  constructor(
    private readonly userDb: UserPointTable,
    private readonly historyDb: PointHistoryTable,
  ) {}

  @Get(':id')
  async point(@Param('id') id: string): Promise<UserPoint> {
    const userId = Number.parseInt(id);
    return this.userDb.selectById(userId);
  }

  @Get(':id/histories')
  async history(@Param('id') id: string): Promise<PointHistory[]> {
    const userId = Number.parseInt(id);
    return this.historyDb.selectAllByUserId(userId);
  }

  @Patch(':id/charge')
  async charge(
    @Param('id') id: string,
    @Body(ValidationPipe) pointDto: PointDto,
  ): Promise<UserPoint> {
    const userId = Number.parseInt(id);
    const amount = pointDto.amount;
    if (amount <= 0) {
      throw new BadRequestException('포인트는 0보다 큰 값이어야 합니다.');
    }

    await this.historyDb.insert(
      userId,
      amount,
      TransactionType.CHARGE,
      Date.now(),
    );
    return this.userDb.insertOrUpdate(userId, amount);
  }

  /**
   * TODO - 특정 유저의 포인트를 사용하는 기능을 작성해주세요.
   */
  @Patch(':id/use')
  async use(
    @Param('id') id: string,
    @Body(ValidationPipe) pointDto: PointDto,
  ): Promise<UserPoint> {
    const userId = Number.parseInt(id);
    const amount = pointDto.amount;
    if (amount <= 0) {
      throw new BadRequestException('포인트는 0보다 큰 값이어야 합니다.');
    }

    const currentPoint = await this.userDb.selectById(userId);
    if (currentPoint.point < amount) {
      throw new BadRequestException('포인트가 부족합니다.');
    }

    await this.historyDb.insert(
      userId,
      amount,
      TransactionType.USE,
      Date.now(),
    );
    return this.userDb.insertOrUpdate(userId, currentPoint.point - amount);
  }
}
