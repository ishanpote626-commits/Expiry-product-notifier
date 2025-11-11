import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Product {
  id: string;
  name: string;
  expiryDate: string;
  category: string;
  notes: string;
  stock: number;
  isSold: boolean;
  notifiedTwoWeeks: boolean;
  notifiedOneWeek: boolean;
  createdAt: string;
}

const STORAGE_KEY = '@products';

export const storageService = {
  async getProducts(): Promise<Product[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting products:', error);
      return [];
    }
  },

  async saveProducts(products: Product[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    } catch (error) {
      console.error('Error saving products:', error);
    }
  },

  async addProduct(product: Omit<Product, 'id' | 'createdAt' | 'notifiedTwoWeeks' | 'notifiedOneWeek' | 'isSold'>): Promise<Product> {
    const products = await this.getProducts();
    const newProduct: Product = {
      ...product,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      notifiedTwoWeeks: false,
      notifiedOneWeek: false,
      isSold: false,
    };
    products.push(newProduct);
    await this.saveProducts(products);
    return newProduct;
  },

  async updateProduct(id: string, updates: Partial<Product>): Promise<void> {
    const products = await this.getProducts();
    const index = products.findIndex(p => p.id === id);
    if (index !== -1) {
      products[index] = { ...products[index], ...updates };
      await this.saveProducts(products);
    }
  },

  async deleteProduct(id: string): Promise<void> {
    const products = await this.getProducts();
    const filtered = products.filter(p => p.id !== id);
    await this.saveProducts(filtered);
  },
};
