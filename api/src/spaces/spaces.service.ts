import { Injectable } from '@nestjs/common';
import { LIBRARY_SPACES, LibrarySpace } from './spaces.data';

@Injectable()
export class SpacesService {
  findAll(): LibrarySpace[] {
    return LIBRARY_SPACES;
  }

  findOne(id: string): LibrarySpace | undefined {
    return LIBRARY_SPACES.find((s) => s.id === id);
  }
}