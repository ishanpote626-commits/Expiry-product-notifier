import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Plus, Package as PackageIcon, ArrowUpDown } from 'lucide-react-native';
import { storageService, Product } from '../../services/storage';
import { notificationService } from '../../services/notifications';
import ProductCard from '../../components/ProductCard';
import AddProductModal from '../../components/AddProductModal';
import EditProductModal from '../../components/EditProductModal';
import SortModal, { SortOption, FilterOption } from '../../components/SortModal';

export default function ProductsScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [sortModalVisible, setSortModalVisible] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [sortOption, setSortOption] = useState<SortOption>('expiry_asc');
  const [filterOption, setFilterOption] = useState<FilterOption>('all');

  useEffect(() => {
    initializeApp();
  }, []);

  useEffect(() => {
    applyFiltersAndSort();
  }, [products, sortOption, filterOption]);

  const initializeApp = async () => {
    const granted = await notificationService.requestPermissions();
    setPermissionGranted(granted);
    await loadProducts();
  };

  const loadProducts = async () => {
    const loadedProducts = await storageService.getProducts();
    setProducts(loadedProducts);
  };

  const applyFiltersAndSort = () => {
    let filtered = [...products];

    if (filterOption === 'active') {
      filtered = filtered.filter(p => !p.isSold);
    } else if (filterOption === 'sold') {
      filtered = filtered.filter(p => p.isSold);
    }

    filtered.sort((a, b) => {
      switch (sortOption) {
        case 'expiry_asc':
          return new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime();
        case 'expiry_desc':
          return new Date(b.expiryDate).getTime() - new Date(a.expiryDate).getTime();
        case 'name_asc':
          return a.name.localeCompare(b.name);
        case 'name_desc':
          return b.name.localeCompare(a.name);
        case 'stock_asc':
          return a.stock - b.stock;
        case 'stock_desc':
          return b.stock - a.stock;
        default:
          return 0;
      }
    });

    setFilteredProducts(filtered);
  };

  const handleAddProduct = async (productData: {
    name: string;
    expiryDate: string;
    category: string;
    notes: string;
    stock: number;
  }) => {
    const newProduct = await storageService.addProduct(productData);

    if (permissionGranted && !newProduct.isSold) {
      await notificationService.scheduleExpiryNotifications(newProduct);
    }

    await loadProducts();
  };

  const handleEditProduct = (product: Product) => {
    setSelectedProduct(product);
    setEditModalVisible(true);
  };

  const handleSaveEdit = async (id: string, updates: {
    name: string;
    expiryDate: string;
    category: string;
    notes: string;
    stock: number;
  }) => {
    await storageService.updateProduct(id, updates);

    if (permissionGranted) {
      await notificationService.cancelProductNotifications(id);
      const updatedProducts = await storageService.getProducts();
      const updatedProduct = updatedProducts.find(p => p.id === id);
      if (updatedProduct && !updatedProduct.isSold) {
        await notificationService.scheduleExpiryNotifications(updatedProduct);
      }
    }

    await loadProducts();
  };

  const handleDeleteProduct = async (id: string) => {
    await notificationService.cancelProductNotifications(id);
    await storageService.deleteProduct(id);
    await loadProducts();
  };

  const handleUpdateStock = async (id: string, newStock: number) => {
    await storageService.updateProduct(id, { stock: newStock });
    await loadProducts();
  };

  const handleMarkSold = async (id: string) => {
    await storageService.updateProduct(id, { isSold: true });
    await notificationService.cancelProductNotifications(id);
    await loadProducts();
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadProducts();
    if (permissionGranted) {
      await notificationService.checkAndScheduleAllNotifications();
    }
    setRefreshing(false);
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconContainer}>
        <PackageIcon color="#CBD5E1" size={64} strokeWidth={1.5} />
      </View>
      <Text style={styles.emptyTitle}>No Products Yet</Text>
      <Text style={styles.emptyText}>
        Start tracking your products by adding your first item.
      </Text>
      <TouchableOpacity
        style={styles.emptyButton}
        onPress={() => setModalVisible(true)}
      >
        <Plus color="#FFFFFF" size={20} />
        <Text style={styles.emptyButtonText}>Add Your First Product</Text>
      </TouchableOpacity>
    </View>
  );

  const getStatsCount = () => {
    const activeProducts = products.filter(p => !p.isSold);
    const expired = activeProducts.filter(p => notificationService.getDaysUntilExpiry(p.expiryDate) < 0).length;
    const critical = activeProducts.filter(p => {
      const days = notificationService.getDaysUntilExpiry(p.expiryDate);
      return days >= 0 && days <= 7;
    }).length;
    const warning = activeProducts.filter(p => {
      const days = notificationService.getDaysUntilExpiry(p.expiryDate);
      return days > 7 && days <= 14;
    }).length;

    return { expired, critical, warning };
  };

  const stats = getStatsCount();
  const activeProductsCount = products.filter(p => !p.isSold).length;

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Expiry Notifier</Text>
          <Text style={styles.headerSubtitle}>
            {activeProductsCount} active · {products.length - activeProductsCount} sold
          </Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.sortButton}
            onPress={() => setSortModalVisible(true)}
          >
            <ArrowUpDown color="#64748B" size={20} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setModalVisible(true)}
          >
            <Plus color="#FFFFFF" size={24} />
          </TouchableOpacity>
        </View>
      </View>

      {!permissionGranted && products.length > 0 && (
        <View style={styles.warningBanner}>
          <Text style={styles.warningText}>
            Enable notifications to receive expiry alerts
          </Text>
        </View>
      )}

      {activeProductsCount > 0 && (stats.expired > 0 || stats.critical > 0 || stats.warning > 0) && (
        <View style={styles.statsContainer}>
          {stats.expired > 0 && (
            <View style={[styles.statCard, styles.expiredCard]}>
              <Text style={styles.statNumber}>{stats.expired}</Text>
              <Text style={styles.statLabel}>Expired</Text>
            </View>
          )}
          {stats.critical > 0 && (
            <View style={[styles.statCard, styles.criticalCard]}>
              <Text style={styles.statNumber}>{stats.critical}</Text>
              <Text style={styles.statLabel}>This Week</Text>
            </View>
          )}
          {stats.warning > 0 && (
            <View style={[styles.statCard, styles.warningCard]}>
              <Text style={styles.statNumber}>{stats.warning}</Text>
              <Text style={styles.statLabel}>2 Weeks</Text>
            </View>
          )}
        </View>
      )}

      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            onDelete={handleDeleteProduct}
            onEdit={handleEditProduct}
            onUpdateStock={handleUpdateStock}
            onMarkSold={handleMarkSold}
          />
        )}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={filteredProducts.length === 0 ? styles.emptyList : styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#3B82F6"
            colors={['#3B82F6']}
          />
        }
      />

      <AddProductModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onAdd={handleAddProduct}
      />

      <EditProductModal
        visible={editModalVisible}
        product={selectedProduct}
        onClose={() => {
          setEditModalVisible(false);
          setSelectedProduct(null);
        }}
        onSave={handleSaveEdit}
      />

      <SortModal
        visible={sortModalVisible}
        onClose={() => setSortModalVisible(false)}
        currentSort={sortOption}
        currentFilter={filterOption}
        onSortChange={setSortOption}
        onFilterChange={setFilterOption}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748B',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  sortButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#3B82F6',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  warningBanner: {
    backgroundColor: '#FEF3C7',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#FDE68A',
  },
  warningText: {
    fontSize: 13,
    color: '#92400E',
    textAlign: 'center',
    fontWeight: '500',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  expiredCard: {
    backgroundColor: '#FEE2E2',
  },
  criticalCard: {
    backgroundColor: '#FFEDD5',
  },
  warningCard: {
    backgroundColor: '#FEF3C7',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  list: {
    paddingTop: 12,
    paddingBottom: 20,
  },
  emptyList: {
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: '#3B82F6',
  },
  emptyButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
