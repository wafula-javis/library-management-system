import { IsInt, IsNotEmpty, Min } from 'class-validator';

export class CreateBorrowRequestDto {
  @IsInt()
  @Min(1)
  @IsNotEmpty()
  bookId: number;
}