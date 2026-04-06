import { vi } from "vitest";

function createModelMock() {
  return {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    updateMany: vi.fn(),
    aggregate: vi.fn(),
    $transaction: vi.fn(),
  };
}

export const prisma = {
  user: createModelMock(),
  task: {
    ...createModelMock(),
    $transaction: vi.fn(),
  },
  habitual: createModelMock(),
  $transaction: vi.fn((fns: any[]) => Promise.all(fns)),
};
