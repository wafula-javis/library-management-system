import { Controller, Get, Param } from '@nestjs/common';
import { SpacesService } from './spaces.service';

@Controller('spaces')
export class SpacesController {
  constructor(private readonly spacesService: SpacesService) {}

  @Get()
  findAll() {
    return this.spacesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    const space = this.spacesService.findOne(id);
    if (!space) {
      return { message: `Space ${id} not found` };
    }
    return space;
  }
}