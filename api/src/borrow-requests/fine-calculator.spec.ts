import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  it('should return 0 when book is returned on time', () => {
    const dueDate = '2026-12-01T00:00:00Z';
    const returnDate = '2026-12-01T00:00:00Z';
    expect(calculateFine(dueDate, returnDate)).toBe(0);
  });

  it('should return 0 when book is returned early', () => {
    const dueDate = '2026-12-05T00:00:00Z';
    const returnDate = '2026-12-01T00:00:00Z';
    expect(calculateFine(dueDate, returnDate)).toBe(0);
  });

  it('should calculate fine for 1 day late at default rate', () => {
    const dueDate = '2026-11-30T00:00:00Z';
    const returnDate = '2026-12-01T00:00:00Z';
    expect(calculateFine(dueDate, returnDate)).toBe(0.50);
  });

  it('should calculate fine for 5 days late at default rate', () => {
    const dueDate = '2026-11-25T00:00:00Z';
    const returnDate = '2026-11-30T00:00:00Z';
    expect(calculateFine(dueDate, returnDate)).toBe(2.50);
  });

  it('should calculate fine with custom rate per day', () => {
    const dueDate = '2026-11-28T00:00:00Z';
    const returnDate = '2026-12-01T00:00:00Z';
    expect(calculateFine(dueDate, returnDate, 1.00)).toBe(3.00);
  });

  it('should handle Date objects as input', () => {
    const dueDate = new Date('2026-11-28');
    const returnDate = new Date('2026-12-02');
    expect(calculateFine(dueDate, returnDate, 0.25)).toBe(1.00);
  });

  it('should return 0 for same-day return', () => {
    const today = new Date();
    expect(calculateFine(today, today)).toBe(0);
  });
});