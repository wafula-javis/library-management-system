import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { GenresModule } from './genres/genres.module';
import { BooksModule } from './books/books.module';
import { AuthModule } from './auth/auth.module';
import { BookingsModule } from './bookings/bookings.module';

@Module({
  imports: [PrismaModule, GenresModule, BooksModule, AuthModule, BookingsModule],
})
export class AppModule {}