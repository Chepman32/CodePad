import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { IAPProduct, IAPPurchase } from '@types/index';
import RNIap, {
  Product,
  Purchase,
  ProductPurchase,
  PurchaseError,
} from 'react-native-iap';

interface IAPState {
  products: IAPProduct[];
  purchases: IAPPurchase[];
  loading: boolean;
  error: string | null;
  isPro: boolean;
  initializeIAP: () => Promise<void>;
  fetchProducts: () => Promise<void>;
  purchaseProduct: (productId: string) => Promise<void>;
  restorePurchases: () => Promise<void>;
}

const PRODUCT_IDS = [
  'codepad.pro.monthly',
  'codepad.pro.yearly',
  'codepad.grammar.pack',
  'codepad.theme.pack',
  'codepad.snippet.pack',
];

export const useIAPStore = create<IAPState>()(
  immer((set, get) => ({
    products: [],
    purchases: [],
    loading: false,
    error: null,
    isPro: false,

    initializeIAP: async () => {
      set({ loading: true, error: null });
      try {
        await RNIap.initConnection();
        await get().fetchProducts();
        await get().restorePurchases();
        set({ loading: false });
      } catch (error) {
        set({ error: (error as Error).message, loading: false });
      }
    },

    fetchProducts: async () => {
      set({ loading: true, error: null });
      try {
        const products = await RNIap.getProducts({ skus: PRODUCT_IDS });
        const mappedProducts: IAPProduct[] = products.map((product: Product) => ({
          productId: product.productId,
          title: product.title,
          description: product.description,
          price: product.localizedPrice,
          type: product.productId.includes('monthly') || product.productId.includes('yearly')
            ? 'subscription'
            : 'non-consumable',
        }));
        set({ products: mappedProducts, loading: false });
      } catch (error) {
        set({ error: (error as Error).message, loading: false });
      }
    },

    purchaseProduct: async (productId) => {
      set({ loading: true, error: null });
      try {
        const purchase = await RNIap.requestPurchase({ sku: productId });
        if (purchase) {
          await RNIap.finishTransaction({ purchase: purchase as ProductPurchase });
          await get().restorePurchases();
        }
      } catch (error) {
        if (error instanceof Error) {
          set({ error: error.message, loading: false });
        } else {
          set({ error: 'Purchase failed', loading: false });
        }
      }
    },

    restorePurchases: async () => {
      set({ loading: true, error: null });
      try {
        const purchases = await RNIap.getAvailablePurchases();
        const mappedPurchases: IAPPurchase[] = purchases.map((purchase: Purchase) => ({
          transactionId: purchase.transactionId || '',
          productId: purchase.productId,
          purchaseDate: new Date(purchase.transactionDate || Date.now()),
          isActive: true,
        }));

        const isPro = mappedPurchases.some(
          (p) =>
            p.productId.includes('pro') ||
            p.productId.includes('monthly') ||
            p.productId.includes('yearly')
        );

        set({ purchases: mappedPurchases, isPro, loading: false });
      } catch (error) {
        set({ error: (error as Error).message, loading: false });
      }
    },
  }))
);
