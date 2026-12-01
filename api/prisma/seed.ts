import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Clean existing data
  await prisma.review.deleteMany();
  await prisma.book.deleteMany();
  await prisma.genre.deleteMany();
  await prisma.user.deleteMany();

  // Seed genres
  const genres = await Promise.all([
    prisma.genre.create({ data: { name: 'Fiction' } }),
    prisma.genre.create({ data: { name: 'Science Fiction' } }),
    prisma.genre.create({ data: { name: 'Mystery' } }),
    prisma.genre.create({ data: { name: 'Non-Fiction' } }),
    prisma.genre.create({ data: { name: 'Fantasy' } }),
  ]);

  // Seed books (15+ across genres)
  const books = [
    { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', isbn: '978-0743273565', totalCopies: 5, genreId: genres[0].id },
    { title: 'To Kill a Mockingbird', author: 'Harper Lee', isbn: '978-0061120084', totalCopies: 3, genreId: genres[0].id },
    { title: '1984', author: 'George Orwell', isbn: '978-0451524935', totalCopies: 4, genreId: genres[1].id },
    { title: 'Brave New World', author: 'Aldous Huxley', isbn: '978-0060850524', totalCopies: 2, genreId: genres[1].id },
    { title: 'Dune', author: 'Frank Herbert', isbn: '978-0441172719', totalCopies: 6, genreId: genres[1].id },
    { title: 'The Murder of Roger Ackroyd', author: 'Agatha Christie', isbn: '978-0062073563', totalCopies: 3, genreId: genres[2].id },
    { title: 'Gone Girl', author: 'Gillian Flynn', isbn: '978-0307588371', totalCopies: 4, genreId: genres[2].id },
    { title: 'The Girl with the Dragon Tattoo', author: 'Stieg Larsson', isbn: '978-0307949486', totalCopies: 2, genreId: genres[2].id },
    { title: 'Sapiens', author: 'Yuval Noah Harari', isbn: '978-0062316097', totalCopies: 5, genreId: genres[3].id },
    { title: 'Educated', author: 'Tara Westover', isbn: '978-0399590504', totalCopies: 3, genreId: genres[3].id },
    { title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman', isbn: '978-0374533557', totalCopies: 2, genreId: genres[3].id },
    { title: 'The Hobbit', author: 'J.R.R. Tolkien', isbn: '978-0547928227', totalCopies: 7, genreId: genres[4].id },
    { title: 'Harry Potter and the Sorcerer\'s Stone', author: 'J.K. Rowling', isbn: '978-0590353427', totalCopies: 8, genreId: genres[4].id },
    { title: 'The Name of the Wind', author: 'Patrick Rothfuss', isbn: '978-0756404741', totalCopies: 4, genreId: genres[4].id },
    { title: 'A Game of Thrones', author: 'George R.R. Martin', isbn: '978-0553103540', totalCopies: 5, genreId: genres[4].id },
    { title: 'Pride and Prejudice', author: 'Jane Austen', isbn: '978-0141439518', totalCopies: 3, genreId: genres[0].id },
  ];

  for (const book of books) {
    await prisma.book.create({ data: book });
  }

  // Seed users
  const hashedPassword = await bcrypt.hash('password123', 10);

  await prisma.user.create({
    data: {
      email: 'librarian@library.com',
      password: hashedPassword,
      name: 'Admin Librarian',
      role: Role.LIBRARIAN,
    },
  });

  await prisma.user.create({
    data: {
      email: 'patron@library.com',
      password: hashedPassword,
      name: 'John Patron',
      role: Role.PATRON,
    },
  });

  console.log('Seed completed successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
  // After seeding books and users, add sample borrow requests
const librarian = await prisma.user.findUnique({ where: { email: 'librarian@library.com' } });
const patron = await prisma.user.findUnique({ where: { email: 'patron@library.com' } });

const firstBook = await prisma.book.findFirst();

await prisma.borrowRequest.create({
  data: {
    bookId: firstBook.id,
    userId: patron.id,
    status: 'BORROWED',
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
  },
});

await prisma.spaceBooking.create({
  data: {
    spaceId: 'study-room-a',
    userId: patron.id,
    date: '2026-12-05',
    startTime: '14:00',
    endTime: '16:00',
    purpose: 'Study group meeting',
    status: 'CONFIRMED',
  },
});