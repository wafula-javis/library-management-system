export interface LibrarySpace {
  id: string;
  name: string;
  capacity: number;
  description: string;
  amenities: string[];
}

export const LIBRARY_SPACES: LibrarySpace[] = [
  {
    id: 'study-room-a',
    name: 'Study Room A',
    capacity: 4,
    description: 'Small quiet room ideal for individual or pair study.',
    amenities: ['Whiteboard', 'Power outlets', 'Natural light'],
  },
  {
    id: 'study-room-b',
    name: 'Study Room B',
    capacity: 6,
    description: 'Medium room suitable for small group work.',
    amenities: ['Whiteboard', 'TV screen', 'Power outlets'],
  },
  {
    id: 'computer-lab',
    name: 'Computer Lab',
    capacity: 20,
    description: 'Open lab with 20 workstations and high-speed internet.',
    amenities: ['20 PCs', 'Printer', 'Scanner', 'High-speed WiFi'],
  },
  {
    id: 'reading-room',
    name: 'Quiet Reading Room',
    capacity: 30,
    description: 'Silent reading area with comfortable seating.',
    amenities: ['Comfortable chairs', 'Good lighting', 'No talking zone'],
  },
  {
    id: 'group-room',
    name: 'Group Discussion Room',
    capacity: 8,
    description: 'Larger room for group discussions and presentations.',
    amenities: ['Projector', 'Whiteboard', 'Conference table', 'Video conferencing'],
  },
];