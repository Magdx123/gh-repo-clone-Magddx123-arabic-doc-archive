import { describe, it, expect } from "vitest";
import { INITIAL_DOCUMENTS, CATEGORIES } from "../documents-data";

describe("Documents Data", () => {
  it("should have initial documents loaded", () => {
    expect(INITIAL_DOCUMENTS.length).toBeGreaterThan(0);
    expect(INITIAL_DOCUMENTS.length).toBe(113);
  });

  it("should have all documents with required fields", () => {
    INITIAL_DOCUMENTS.forEach((doc) => {
      expect(doc).toHaveProperty("id");
      expect(doc).toHaveProperty("title");
      expect(doc).toHaveProperty("imageUrl");
      expect(doc).toHaveProperty("category");
      expect(doc.id).toBeTruthy();
      expect(doc.title).toBeTruthy();
      expect(doc.imageUrl).toBeTruthy();
    });
  });

  it("should have valid image URLs", () => {
    INITIAL_DOCUMENTS.forEach((doc) => {
      expect(doc.imageUrl).toMatch(/^https?:\/\//);
    });
  });

  it("should have categories defined", () => {
    expect(CATEGORIES.length).toBeGreaterThan(0);
    expect(CATEGORIES.length).toBe(6);
  });

  it("should have all categories with required fields", () => {
    CATEGORIES.forEach((cat) => {
      expect(cat).toHaveProperty("id");
      expect(cat).toHaveProperty("label");
      expect(cat).toHaveProperty("icon");
      expect(cat).toHaveProperty("color");
      expect(cat.id).toBeTruthy();
      expect(cat.label).toBeTruthy();
      expect(cat.color).toMatch(/^#[0-9A-F]{6}$/i);
    });
  });

  it("should infer categories from document URLs", () => {
    const waqfDocs = INITIAL_DOCUMENTS.filter((doc) => doc.category === "waqf");
    const unclassifiedDocs = INITIAL_DOCUMENTS.filter((doc) => doc.category === null);

    // At least some documents should be classified
    const classifiedDocs = INITIAL_DOCUMENTS.filter((doc) => doc.category !== null);
    expect(classifiedDocs.length).toBeGreaterThan(0);
    
    // Some documents should remain unclassified
    expect(unclassifiedDocs.length).toBeGreaterThan(0);
  });

  it("should have unique document IDs", () => {
    const ids = INITIAL_DOCUMENTS.map((doc) => doc.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });

  it("should have valid category references", () => {
    const categoryIds = CATEGORIES.map((cat) => cat.id);
    INITIAL_DOCUMENTS.forEach((doc) => {
      if (doc.category !== null) {
        expect(categoryIds).toContain(doc.category);
      }
    });
  });
});

describe("Statistics Calculation", () => {
  it("should calculate correct totals", () => {
    const total = INITIAL_DOCUMENTS.length;
    const classified = INITIAL_DOCUMENTS.filter((doc) => doc.category !== null).length;
    const unclassified = INITIAL_DOCUMENTS.filter((doc) => doc.category === null).length;

    expect(total).toBe(113);
    expect(classified + unclassified).toBe(total);
  });

  it("should have category distribution", () => {
    const byCategory: Record<string, number> = {};
    CATEGORIES.forEach((cat) => {
      byCategory[cat.id] = INITIAL_DOCUMENTS.filter((doc) => doc.category === cat.id).length;
    });

    const totalCategorized = Object.values(byCategory).reduce((a, b) => a + b, 0);
    const classified = INITIAL_DOCUMENTS.filter((doc) => doc.category !== null).length;

    expect(totalCategorized).toBe(classified);
  });
});
