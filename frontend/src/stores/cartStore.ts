import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '@/services/api';
import { Product } from '@/types';

export interface CartItem {
  _id: string; // the cart item id
  productId: Product; // the actual product object with details
  size: string;
  color: string;
  quantity: number;
  selected?: boolean;
}

interface CartResponse {
  data?: {
    items?: CartItem[];
  };
  items?: CartItem[];
  itemsGroups?: Array<{
    sellerId: any;
    items: CartItem[];
  }>;
}

interface CartState {
  itemCount: number;
  items: CartItem[];
  isLoading: boolean;
  fetchCart: () => Promise<void>;
  addItem: (productId: string, quantity: number, size: string, color: string) => Promise<void>;
  updateItemQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  removeItems: (itemIds: string[]) => Promise<void>;
  toggleItemSelection: (itemId: string, selected: boolean) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      itemCount: 0,
      items: [],
      isLoading: false,

      fetchCart: async () => {
        set({ isLoading: true });
        try {
          const res = await api.get('/cart') as CartResponse;
          const previousSelection = new Map(
            get().items.map((item) => [item._id, item.selected] as const)
          );
          
          let rawItems: CartItem[] = [];
          if (res.itemsGroups && Array.isArray(res.itemsGroups)) {
            res.itemsGroups.forEach((group: any) => {
              if (group.items) {
                rawItems = [...rawItems, ...group.items];
              }
            });
          } else {
            rawItems = res.data?.items || res.items || [];
          }
          
          const itemsData: CartItem[] = rawItems.map((item) => ({
            ...item,
            selected: previousSelection.get(item._id) ?? true,
          }));
          
          const count = itemsData.reduce((sum, item) => sum + item.quantity, 0);
          set({ items: itemsData, itemCount: count, isLoading: false });
        } catch (error) {
          set({ isLoading: false });
          console.error("Failed to fetch cart", error);
        }
      },

      addItem: async (productId: string, quantity = 1, size: string, color: string) => {
        try {
          await api.post('/cart/items', { productId, quantity, size, color });
          await get().fetchCart();
        } catch (error) {
          console.error("Failed to add to cart", error);
        }
      },

      updateItemQuantity: async (itemId: string, quantity: number) => {
        try {
          await api.patch('/cart/items/' + itemId, { quantity });
          await get().fetchCart();
        } catch (error) {
          console.error("Failed to update cart item", error);
        }
      },

      removeItem: async (itemId: string) => {
        try {
          await api.delete('/cart/items/' + itemId);
          await get().fetchCart();
        } catch (error) {
          console.error("Failed to remove cart item", error);
        }
      },

      removeItems: async (itemIds: string[]) => {
        try {
          await Promise.all(itemIds.map((itemId) => api.delete('/cart/items/' + itemId)));
          await get().fetchCart();
        } catch (error) {
          console.error("Failed to remove cart items", error);
        }
      },
      
      toggleItemSelection: (itemId: string, selected: boolean) => {
        set((state) => {
           const newItems = state.items.map(item => 
             item._id === itemId ? { ...item, selected } : item
           );
           return { items: newItems };
        });
      },

      clearCart: () => set({ itemCount: 0, items: [] }),
    }),
    {
      name: 'cart-storage',
    }
  )
);
