import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('books/:bookId/reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get()
  findByBook(@Param('bookId') bookId: string) {
    return this.reviewsService.findByBook(+bookId);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(
    @Param('bookId') bookId: string,
    @Body() dto: CreateReviewDto,
    @Req() req,
  ) {
    return this.reviewsService.create(+bookId, req.user.id, dto);
  }

  @Delete(':reviewId')
  @UseGuards(JwtAuthGuard)
  remove(
    @Param('bookId') bookId: string,
    @Param('reviewId') reviewId: string,
    @Req() req,
  ) {
    return this.reviewsService.remove(+reviewId, req.user.id, req.user.role);
  }
}