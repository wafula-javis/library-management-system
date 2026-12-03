import { Injectable, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { BookingStatus } from '@prisma/client';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, dto: CreateBookingDto) {
    if (dto.startTime >= dto.endTime) {
      throw new BadRequestException('End time must be after start time');
    }

    // Server-side conflict check
    const conflict = await this.prisma.spaceBooking.findFirst({
      where: {
        spaceId: dto.spaceId,
        date: dto.date,
        status: { in: [BookingStatus.PENDING, BookingStatus.CONFIRMED] },
        OR: [
          {
            startTime: { lt: dto.endTime },
            endTime: { gt: dto.startTime },
          },
        ],
      },
    });

    if (conflict) {
      throw new ConflictException(
        `Space "${dto.spaceId}" is already booked on ${dto.date} from ${conflict.startTime} to ${conflict.endTime}`,
      );
    }

    return this.prisma.spaceBooking.create({
      data: {
        ...dto,
        userId,
        status: BookingStatus.PENDING,
      },
      include: { user: { select: { id: true, name: true, email: true } } },
    });
  }

  async findAll(filters?: { spaceId?: string; date?: string; userId?: number }) {
    const where: any = {};
    if (filters?.spaceId) where.spaceId = filters.spaceId;
    if (filters?.date) where.date = filters.date;
    if (filters?.userId) where.userId = filters.userId;

    return this.prisma.spaceBooking.findMany({
      where,
      include: { user: { select: { id: true, name: true, email: true } } },
      orderBy: { date: 'desc' },
    });
  }

  async findOne(id: number) {
    const booking = await this.prisma.spaceBooking.findUnique({
      where: { id },
      include: { user: { select: { id: true, name: true, email: true } } },
    });
    if (!booking) {
      throw new BadRequestException(`Booking with id ${id} not found`);
    }
    return booking;
  }

  async updateStatus(id: number, status: BookingStatus) {
    await this.findOne(id);
    return this.prisma.spaceBooking.update({
      where: { id },
      data: { status },
      include: { user: { select: { id: true, name: true, email: true } } },
    });
  }

  findMyBookings(userId: number) {
    return this.prisma.spaceBooking.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
    });
  }
}