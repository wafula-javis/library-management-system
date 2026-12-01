import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
import { BorrowStatus, Role } from '@prisma/client';
import { calculateFine } from './fine-calculator';

@Injectable()
export class BorrowRequestsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    // Check if book exists and has available copies
    const book = await this.prisma.book.findUnique({ where: { id: dto.bookId } });
    if (!book) {
      throw new NotFoundException(`Book with id ${dto.bookId} not found`);
    }

    if (book.availableCopies <= 0) {
      throw new BadRequestException('No copies available for borrowing');
    }

    // Check if user already has an active borrow request for this book
    const existing = await this.prisma.borrowRequest.findFirst({
      where: {
        userId,
        bookId: dto.bookId,
        status: { in: [BorrowStatus.PENDING, BorrowStatus.APPROVED, BorrowStatus.BORROWED] },
      },
    });

    if (existing) {
      throw new BadRequestException('You already have an active borrow request for this book');
    }

    return this.prisma.borrowRequest.create({
      data: {
        bookId: dto.bookId,
        userId,
        status: BorrowStatus.PENDING,
      },
      include: {
        book: { include: { genre: true } },
        user: { select: { id: true, name: true, email: true } },
      },
    });
  }

  async createFromReadingList(userId: number, bookIds: number[]) {
    const results = [];
    for (const bookId of bookIds) {
      try {
        const request = await this.create(userId, { bookId });
        results.push({ bookId, success: true, request });
      } catch (err) {
        results.push({ bookId, success: false, error: err.message });
      }
    }
    return results;
  }

  async findAll(filters?: { status?: BorrowStatus; userId?: number }) {
    const where: any = {};
    if (filters?.status) where.status = filters.status;
    if (filters?.userId) where.userId = filters.userId;

    return this.prisma.borrowRequest.findMany({
      where,
      include: {
        book: { include: { genre: true } },
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id },
      include: {
        book: { include: { genre: true } },
        user: { select: { id: true, name: true, email: true } },
      },
    });
    if (!request) {
      throw new NotFoundException(`Borrow request with id ${id} not found`);
    }
    return request;
  }

  async updateStatus(
    id: number,
    dto: UpdateBorrowRequestDto,
    librarianId: number,
  ) {
    const request = await this.findOne(id);

    // Verify librarian role
    const librarian = await this.prisma.user.findUnique({ where: { id: librarianId } });
    if (!librarian || librarian.role !== Role.LIBRARIAN) {
      throw new ForbiddenException('Only librarians can update borrow request status');
    }

    const updates: any = { status: dto.status };

    // Auto-calculate fine when status changes to RETURNED
    if (dto.status === BorrowStatus.RETURNED) {
      const returnDate = dto.returnDate ? new Date(dto.returnDate) : new Date();
      updates.returnDate = returnDate;

      if (request.dueDate) {
        const fine = calculateFine(request.dueDate, returnDate);
        updates.fineAmount = fine;
      }
    }

    // When approving, set due date (14 days from now)
    if (dto.status === BorrowStatus.APPROVED && !request.dueDate) {
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 14);
      updates.dueDate = dueDate;
    }

    // When moving to BORROWED, decrement available copies
    if (dto.status === BorrowStatus.BORROWED) {
      await this.prisma.book.update({
        where: { id: request.bookId },
        data: { availableCopies: { decrement: 1 } },
      });
    }

    // When returning, increment available copies
    if (dto.status === BorrowStatus.RETURNED) {
      await this.prisma.book.update({
        where: { id: request.bookId },
        data: { availableCopies: { increment: 1 } },
      });
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data: updates,
      include: {
        book: { include: { genre: true } },
        user: { select: { id: true, name: true, email: true } },
      },
    });
  }

  async findMyRequests(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: {
        book: { include: { genre: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}