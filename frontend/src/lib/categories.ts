"use client";

import { useState, useEffect } from "react";

export interface SubCategoryItem {
  id: number;
  name: string;
}

export interface ParentCategoryItem {
  id: number;
  name: string;
  categories?: SubCategoryItem[];
}

export function normalizeCategoryName(input: string | null | undefined): string {
  if (!input) return "";
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}

let cachedCategories: ParentCategoryItem[] | null = null;
let inflightPromise: Promise<ParentCategoryItem[]> | null = null;

export async function fetchCategoriesTree(): Promise<ParentCategoryItem[]> {
  if (cachedCategories) {
    return cachedCategories;
  }
  if (!inflightPromise) {
    inflightPromise = fetch("/api/categories")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.data && Array.isArray(json.data)) {
          const mapped: ParentCategoryItem[] = json.data.map(
            (p: { id: number; name: string; categories?: { id: number; name: string }[] }) => ({
              id: p.id,
              name: p.name,
              categories: Array.isArray(p.categories)
                ? p.categories.map((c) => ({ id: c.id, name: c.name }))
                : [],
            })
          );
          cachedCategories = mapped;
          return mapped;
        }
        return [];
      })
      .catch(() => [])
      .finally(() => {
        inflightPromise = null;
      });
  }
  return inflightPromise;
}

export function useCategoriesTree() {
  const [categories, setCategories] = useState<ParentCategoryItem[]>(cachedCategories ?? []);
  const [loaded, setLoaded] = useState<boolean>(cachedCategories !== null);

  useEffect(() => {
    let active = true;
    fetchCategoriesTree().then((tree) => {
      if (active) {
        setCategories(tree);
        setLoaded(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return { categories, loaded };
}

export function findParentCategoryByKeywords(
  tree: ParentCategoryItem[],
  keywords: string[]
): ParentCategoryItem | undefined {
  const normKeywords = keywords.map(normalizeCategoryName);
  return tree.find((parent) => {
    const normName = normalizeCategoryName(parent.name);
    return normKeywords.some((kw) => normName === kw || normName.includes(kw));
  });
}

export function findSubCategoryByKeywords(
  tree: ParentCategoryItem[],
  keywords: string[]
): SubCategoryItem | undefined {
  const normKeywords = keywords.map(normalizeCategoryName);
  for (const parent of tree) {
    for (const sub of parent.categories || []) {
      const normName = normalizeCategoryName(sub.name);
      if (normKeywords.some((kw) => normName === kw || normName.includes(kw))) {
        return sub;
      }
    }
  }
  return undefined;
}

export function findLaptopParentCategory(tree: ParentCategoryItem[]): ParentCategoryItem | undefined {
  return findParentCategoryByKeywords(tree, ["may tinh xach tay", "laptop"]);
}

export function findAccessoriesParentCategory(
  tree: ParentCategoryItem[]
): ParentCategoryItem | undefined {
  return findParentCategoryByKeywords(tree, ["phu kien may tinh"]);
}
