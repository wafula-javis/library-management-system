import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async create(bookId: number, userId: number, dto: CreateReviewDto) {
    const book = await this.prisma.book.findUnique({ where: { id: bookId } });
    if (!book) {
      throw new NotFoundException(`Book with id ${bookId} not found`);
    }

    try {
      return await this.prisma.review.create({
        data: {
          bookId,
          userId,
          rating: dto.rating,
          comment: dto.comment,
        },
        include: {
          user: { select: { id: true, name: true } },
        },
      });
    } catch (err) {
      if (err.code === 'P2002') {
        throw new ConflictException('You have already reviewed this book');
      }
      throw err;
    }
  }

  findByBook(bookId: number) {
    return this.prisma.review.findMany({
      where: { bookId },
      include: {
        user: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async remove(id: number, userId: number, userRole: string) {
    const review = await this.prisma.review.findUnique({ where: { id } });
    if (!review) {
      throw new NotFoundException(`Review with id ${id} not found`);
    }
    if (review.userId !== userId && userRole !== 'LIBRARIAN') {
      throw new ForbiddenException('You can only delete your own reviews');
    }
    return this.prisma.review.delete({ where: { id } });
  }
}