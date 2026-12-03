import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import { BorrowRequestsService } from './borrow-requests.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { BorrowStatus, Role } from '@prisma/client';

@Controller('borrow-requests')
export class BorrowRequestsController {
  constructor(private readonly borrowRequestsService: BorrowRequestsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Req() req, @Body() dto: CreateBorrowRequestDto) {
    return this.borrowRequestsService.create(req.user.id, dto);
  }

  @Post('from-reading-list')
  @UseGuards(JwtAuthGuard)
  createFromReadingList(@Req() req, @Body() body: { bookIds: number[] }) {
    return this.borrowRequestsService.createFromReadingList(req.user.id, body.bookIds);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  findAll(
    @Query('status') status?: BorrowStatus,
    @Query('userId') userId?: string,
  ) {
    return this.borrowRequestsService.findAll({
      status,
      userId: userId ? parseInt(userId) : undefined,
    });
  }

  @Get('my')
  @UseGuards(JwtAuthGuard)
  findMyRequests(@Req() req) {
    return this.borrowRequestsService.findMyRequests(req.user.id);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  findOne(@Param('id') id: string) {
    return this.borrowRequestsService.findOne(+id);
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateBorrowRequestDto,
    @Req() req,
  ) {
    return this.borrowRequestsService.updateStatus(+id, dto, req.user.id);
  }
}