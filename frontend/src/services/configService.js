import axios from 'axios';
import { API_URL } from '@/utils/api';
import { FALLBACK_CATEGORIES, getDefaultColorForIcon } from '@/utils/weatherMeta';

const LOCAL_CATS_KEY = 'imd_dynamic_categories_v1';

const authHeader = (token) => ({
  headers: { Authorization: `Bearer ${token}` },
});

const toSlug = (text) =>
  String(text || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const readLocalCategories = () => {
  if (typeof window === 'undefined') return [...FALLBACK_CATEGORIES];
  try {
    const raw = localStorage.getItem(LOCAL_CATS_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_CATS_KEY, JSON.stringify(FALLBACK_CATEGORIES));
      return [...FALLBACK_CATEGORIES];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? parsed : [...FALLBACK_CATEGORIES];
  } catch {
    return [...FALLBACK_CATEGORIES];
  }
};

const writeLocalCategories = (cats) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(LOCAL_CATS_KEY, JSON.stringify(cats));
  }
};

export const getPublicConfig = async () => {
  try {
    const res = await axios.get(`${API_URL}/config/public`);
    return { ...res.data, source: 'api' };
  } catch (err) {
    // Graceful fallback if remote backend hasn't deployed /api/config yet
    const localCats = readLocalCategories().filter((c) => c.isActive !== false);
    return { categories: localCats, source: 'local' };
  }
};

export const getAllConfig = async (token) => {
  try {
    const res = await axios.get(`${API_URL}/config/all`, authHeader(token));
    return { ...res.data, source: 'api' };
  } catch (err) {
    if (err?.response?.status === 404 || !err?.response) {
      return { categories: readLocalCategories(), source: 'local' };
    }
    throw err;
  }
};

export const createCategory = async (data, token) => {
  const payload = {
    name: data.name?.trim(),
    icon: data.icon || 'sparkles',
    color: data.color || getDefaultColorForIcon(data.icon),
  };

  try {
    const res = await axios.post(
      `${API_URL}/config/categories`,
      payload,
      authHeader(token)
    );
    return { ...res.data, source: 'api' };
  } catch (err) {
    if (err?.response?.status === 404 || !err?.response) {
      const current = readLocalCategories();
      const slug = toSlug(payload.name);
      if (current.some((c) => c.slug === slug)) {
        throw new Error(`Category "${payload.name}" already exists`);
      }
      const newCat = {
        _id: `local-${Date.now()}`,
        ...payload,
        slug,
        isActive: true,
      };
      const updated = [...current, newCat];
      writeLocalCategories(updated);
      return { msg: 'Category saved locally', category: newCat, source: 'local' };
    }
    throw err;
  }
};

export const updateCategory = async (id, data, token) => {
  try {
    const res = await axios.put(
      `${API_URL}/config/categories/${id}`,
      data,
      authHeader(token)
    );
    return res.data;
  } catch (err) {
    if (err?.response?.status === 404 || !err?.response) {
      const updated = readLocalCategories().map((c) =>
        c._id === id ? { ...c, ...data } : c
      );
      writeLocalCategories(updated);
      return { msg: 'Category updated locally' };
    }
    throw err;
  }
};

export const deleteCategory = async (id, token) => {
  try {
    const res = await axios.delete(
      `${API_URL}/config/categories/${id}`,
      authHeader(token)
    );
    return res.data;
  } catch (err) {
    if (err?.response?.status === 404 || !err?.response) {
      const updated = readLocalCategories().filter((c) => c._id !== id);
      writeLocalCategories(updated);
      return { msg: 'Category deleted locally' };
    }
    throw err;
  }
};
