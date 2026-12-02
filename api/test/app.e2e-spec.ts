import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Library Management System (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let authToken: string;
  let patronToken: string;
  let bookId: number;
  let genreId: number;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    app.enableCors();
    await app.init();

    prisma = app.get(PrismaService);
    await prisma.$connect();

    // Clean and seed test data
    await prisma.review.deleteMany();
    await prisma.borrowRequest.deleteMany();
    await prisma.spaceBooking.deleteMany();
    await prisma.book.deleteMany();
    await prisma.genre.deleteMany();
    await prisma.user.deleteMany();

    // Create genre
    const genre = await prisma.genre.create({ data: { name: 'Test Fiction' } });
    genreId = genre.id;

    // Create book
    const book = await prisma.book.create({
      data: {
        title: 'Test Book',
        author: 'Test Author',
        isbn: '978-0000000001',
        totalCopies: 5,
        availableCopies: 5,
        genreId,
      },
    });
    bookId = book.id;

    // Create librarian user
    const librarian = await prisma.user.create({
      data: {
        email: 'test-librarian@test.com',
        password: '$2a$10$hashed', // bcrypt hash of 'password123'
        name: 'Test Librarian',
        role: 'LIBRARIAN',
      },
    });

    // Create patron user
    const patron = await prisma.user.create({
      data: {
        email: 'test-patron@test.com',
        password: '$2a$10$hashed',
        name: 'Test Patron',
        role: 'PATRON',
      },
    });

    // Login as librarian
    const libRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'test-librarian@test.com', password: 'password123' });
    authToken = libRes.body.access_token;

    // Login as patron
    const patRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'test-patron@test.com', password: 'password123' });
    patronToken = patRes.body.access_token;
  });

  afterAll(async () => {
    await prisma.$disconnect();
    await app.close();
  });

  describe('Auth', () => {
    it('POST /auth/login - should return 401 for invalid credentials', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: 'wrong@test.com', password: 'wrong' })
        .expect(401);
    });

    it('POST /auth/login - should return token for valid credentials', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: 'test-patron@test.com', password: 'password123' })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('access_token');
          expect(res.body).toHaveProperty('id');
          expect(res.body).toHaveProperty('role');
        });
    });
  });

  describe('Books', () => {
    it('GET /books - should return paginated books', () => {
      return request(app.getHttpServer())
        .get('/books')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('data');
          expect(res.body).toHaveProperty('total');
          expect(res.body).toHaveProperty('page');
          expect(Array.isArray(res.body.data)).toBe(true);
        });
    });

    it('GET /books?search=test - should filter by title', () => {
      return request(app.getHttpServer())
        .get('/books?search=test')
        .expect(200)
        .expect((res) => {
          expect(res.body.data.length).toBeGreaterThan(0);
          expect(res.body.data[0].title.toLowerCase()).toContain('test');
        });
    });

    it('GET /books/:id - should return a single book', () => {
      return request(app.getHttpServer())
        .get(`/books/${bookId}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(bookId);
          expect(res.body).toHaveProperty('genre');
        });
    });
  });

  describe('Borrow Requests - Role Checks', () => {
    it('POST /borrow-requests - patron can create a borrow request', () => {
      return request(app.getHttpServer())
        .post('/borrow-requests')
        .set('Authorization', `Bearer ${patronToken}`)
        .send({ bookId })
        .expect(201)
        .expect((res) => {
          expect(res.body.status).toBe('PENDING');
          expect(res.body.bookId).toBe(bookId);
        });
    });

    it('PATCH /borrow-requests/:id/status - patron CANNOT update status (403)', () => {
      return request(app.getHttpServer())
        .patch('/borrow-requests/1/status')
        .set('Authorization', `Bearer ${patronToken}`)
        .send({ status: 'APPROVED' })
        .expect(403);
    });

    it('PATCH /borrow-requests/:id/status - librarian CAN approve', () => {
      return request(app.getHttpServer())
        .patch('/borrow-requests/1/status')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ status: 'APPROVED' })
        .expect(200)
        .expect((res) => {
          expect(res.body.status).toBe('APPROVED');
          expect(res.body).toHaveProperty('dueDate');
        });
    });
  });

  describe('Bookings - Conflict Detection', () => {
    it('POST /bookings - should create a booking', () => {
      return request(app.getHttpServer())
        .post('/bookings')
        .set('Authorization', `Bearer ${patronToken}`)
        .send({
          spaceId: 'study-room-a',
          date: '2026-12-10',
          startTime: '10:00',
          endTime: '12:00',
        })
        .expect(201);
    });

    it('POST /bookings - should throw ConflictException on overlap', () => {
      return request(app.getHttpServer())
        .post('/bookings')
        .set('Authorization', `Bearer ${patronToken}`)
        .send({
          spaceId: 'study-room-a',
          date: '2026-12-10',
          startTime: '11:00',
          endTime: '13:00',
        })
        .expect(409)
        .expect((res) => {
          expect(res.body.message).toContain('already booked');
        });
    });

    it('POST /bookings - should allow non-overlapping booking', () => {
      return request(app.getHttpServer())
        .post('/bookings')
        .set('Authorization', `Bearer ${patronToken}`)
        .send({
          spaceId: 'study-room-a',
          date: '2026-12-10',
          startTime: '13:00',
          endTime: '15:00',
        })
        .expect(201);
    });
  });

  describe('Reviews - Advanced Feature', () => {
    it('POST /books/:bookId/reviews - patron can leave a review', () => {
      return request(app.getHttpServer())
        .post(`/books/${bookId}/reviews`)
        .set('Authorization', `Bearer ${patronToken}`)
        .send({ rating: 4, comment: 'Great book!' })
        .expect(201)
        .expect((res) => {
          expect(res.body.rating).toBe(4);
          expect(res.body.comment).toBe('Great book!');
        });
    });

    it('POST /books/:bookId/reviews - should reject duplicate review (409)', () => {
      return request(app.getHttpServer())
        .post(`/books/${bookId}/reviews`)
        .set('Authorization', `Bearer ${patronToken}`)
        .send({ rating: 5, comment: 'Another review' })
        .expect(409);
    });

    it('POST /books/:bookId/reviews - should reject rating outside 1-5 (400)', () => {
      return request(app.getHttpServer())
        .post(`/books/${bookId}/reviews`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ rating: 6, comment: 'Invalid' })
        .expect(400);
    });

    it('GET /books/:bookId/reviews - should return reviews', () => {
      return request(app.getHttpServer())
        .get(`/books/${bookId}/reviews`)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body.length).toBeGreaterThan(0);
        });
    });
  });
});