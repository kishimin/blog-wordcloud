import "@testing-library/jest-dom/vitest";
import { afterAll, afterEach, beforeAll } from "vitest";
import { worker } from "@/mocks/browser";

beforeAll(() => worker.start());

afterEach(() => {
  worker.resetHandlers();
  localStorage.clear();
});

afterAll(() => worker.stop());
