import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, dto: CreateBookingDto) {
    if (dto.startTime >= dto.endTime) {
      throw new BadRequestException('End time must be after start time');
    }

    // Check for conflicts
    const conflict = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        date: dto.date,
        OR: [
          {
            startTime: { lt: dto.endTime },
            endTime: { gt: dto.startTime },
          },
        ],
      },
    });

    if (conflict) {
      throw new BadRequestException('This space is already booked for the selected time');
    }

    return this.prisma.booking.create({
      data: {
        ...dto,
        userId,
      },
      include: { user: { select: { id: true, name: true, email: true } } },
    });
  }

  findByUser(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
    });
  }
}