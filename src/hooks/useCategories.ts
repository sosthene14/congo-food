import { useCallback } from 'react';
import api from '../services/api';
import { Category } from '../types/categories';
import { useCategoryStore } from '../store/useCategoryStore';

export const useCategoryApi = () => {
    const { setCategories, setLoading, setError, addCategory, updateCategory, deleteCategory } = useCategoryStore();

    const fetchCategories = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await api.get('/categories');
            setCategories(response.data);
        } catch (err: any) {
            setError(err.message || 'Erreur lors de la récupération des catégories');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const fetchCategory = useCallback(async (id: string) => {
        setLoading(true);
        setError(null);
        try {
            const response = await api.get(`/categories/${id}`);
            return response.data as Category;
        } catch (err: any) {
            setError(err.message || 'Erreur lors de la récupération de la catégorie');
            throw err;
        } finally {
            setLoading(false);
        }
    }, [setLoading, setError]);

    const createCategory = useCallback(
        async (category: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>, imageFile?: File) => {
            setLoading(true);
            setError(null);
            try {
                const formData = new FormData();
                Object.entries(category).forEach(([key, value]) => {
                    if (key !== 'imageFile' && value !== undefined) {
                        formData.append(key, value.toString());
                    }
                });
                if (imageFile) {
                    formData.append('imageFile', imageFile);
                }

                const response = await api.post('/categories', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });

                const newCategory = {
                    ...category,
                    id: response.data.id,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                    imageUrl: response.data.image_url,
                };

                addCategory(newCategory);
            } catch (err: any) {
                setError(err.message || 'Erreur lors de la création de la catégorie');
                throw err;
            } finally {
                setLoading(false);
            }
        },
        [setLoading, setError, addCategory]
    );

    const updateCategoryApi = useCallback(
        async (id: string, category: Partial<Category>, imageFile?: File) => {
            setLoading(true);
            setError(null);
            try {
                const formData = new FormData();
                Object.entries(category).forEach(([key, value]) => {
                    if (key !== 'imageFile' && value !== undefined) {
                        formData.append(key, value.toString());
                    }
                });
                if (imageFile) {
                    formData.append('imageFile', imageFile);
                }

                const response = await api.post(`/categories/${id}`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });

                updateCategory(id, category, response.data.image_url);
            } catch (err: any) {
                setError(err.message || 'Erreur lors de la mise à jour de la catégorie');
                throw err;
            } finally {
                setLoading(false);
            }
        },
        [setLoading, setError, updateCategory]
    );

    const deleteCategoryApi = useCallback(
        async (id: string) => {
            setLoading(true);
            setError(null);
            try {
                await api.delete(`/categories/${id}`);
                deleteCategory(id);
            } catch (err: any) {
                setError(err.message || 'Erreur lors de la suppression de la catégorie');
                throw err;
            } finally {
                setLoading(false);
            }
        },
        [setLoading, setError, deleteCategory]
    );

    return {
        fetchCategories,
        fetchCategory,
        createCategory,
        updateCategory: updateCategoryApi,
        deleteCategory: deleteCategoryApi,
    };
};