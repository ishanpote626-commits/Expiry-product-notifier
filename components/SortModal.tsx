import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
} from 'react-native';
import { X, ArrowUpDown, Calendar, Package, CheckCircle2 } from 'lucide-react-native';

export type SortOption = 'expiry_asc' | 'expiry_desc' | 'name_asc' | 'name_desc' | 'stock_asc' | 'stock_desc';
export type FilterOption = 'all' | 'active' | 'sold';

interface SortModalProps {
  visible: boolean;
  onClose: () => void;
  currentSort: SortOption;
  currentFilter: FilterOption;
  onSortChange: (sort: SortOption) => void;
  onFilterChange: (filter: FilterOption) => void;
}

export default function SortModal({
  visible,
  onClose,
  currentSort,
  currentFilter,
  onSortChange,
  onFilterChange,
}: SortModalProps) {
  const handleSortSelect = (sort: SortOption) => {
    onSortChange(sort);
    onClose();
  };

  const handleFilterSelect = (filter: FilterOption) => {
    onFilterChange(filter);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <Text style={styles.title}>Sort & Filter</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <X color="#64748B" size={24} />
            </TouchableOpacity>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <ArrowUpDown color="#475569" size={20} />
              <Text style={styles.sectionTitle}>Sort By</Text>
            </View>

            <TouchableOpacity
              style={[styles.option, currentSort === 'expiry_asc' && styles.optionSelected]}
              onPress={() => handleSortSelect('expiry_asc')}
            >
              <Calendar color="#64748B" size={18} />
              <Text style={styles.optionText}>Expiry Date (Soonest First)</Text>
              {currentSort === 'expiry_asc' && <CheckCircle2 color="#3B82F6" size={20} />}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.option, currentSort === 'expiry_desc' && styles.optionSelected]}
              onPress={() => handleSortSelect('expiry_desc')}
            >
              <Calendar color="#64748B" size={18} />
              <Text style={styles.optionText}>Expiry Date (Latest First)</Text>
              {currentSort === 'expiry_desc' && <CheckCircle2 color="#3B82F6" size={20} />}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.option, currentSort === 'name_asc' && styles.optionSelected]}
              onPress={() => handleSortSelect('name_asc')}
            >
              <Package color="#64748B" size={18} />
              <Text style={styles.optionText}>Name (A-Z)</Text>
              {currentSort === 'name_asc' && <CheckCircle2 color="#3B82F6" size={20} />}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.option, currentSort === 'name_desc' && styles.optionSelected]}
              onPress={() => handleSortSelect('name_desc')}
            >
              <Package color="#64748B" size={18} />
              <Text style={styles.optionText}>Name (Z-A)</Text>
              {currentSort === 'name_desc' && <CheckCircle2 color="#3B82F6" size={20} />}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.option, currentSort === 'stock_asc' && styles.optionSelected]}
              onPress={() => handleSortSelect('stock_asc')}
            >
              <Package color="#64748B" size={18} />
              <Text style={styles.optionText}>Stock (Low to High)</Text>
              {currentSort === 'stock_asc' && <CheckCircle2 color="#3B82F6" size={20} />}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.option, currentSort === 'stock_desc' && styles.optionSelected]}
              onPress={() => handleSortSelect('stock_desc')}
            >
              <Package color="#64748B" size={18} />
              <Text style={styles.optionText}>Stock (High to Low)</Text>
              {currentSort === 'stock_desc' && <CheckCircle2 color="#3B82F6" size={20} />}
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <CheckCircle2 color="#475569" size={20} />
              <Text style={styles.sectionTitle}>Filter</Text>
            </View>

            <View style={styles.filterRow}>
              <TouchableOpacity
                style={[styles.filterChip, currentFilter === 'all' && styles.filterChipSelected]}
                onPress={() => handleFilterSelect('all')}
              >
                <Text style={[styles.filterChipText, currentFilter === 'all' && styles.filterChipTextSelected]}>
                  All Products
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.filterChip, currentFilter === 'active' && styles.filterChipSelected]}
                onPress={() => handleFilterSelect('active')}
              >
                <Text style={[styles.filterChipText, currentFilter === 'active' && styles.filterChipTextSelected]}>
                  Active Only
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.filterChip, currentFilter === 'sold' && styles.filterChipSelected]}
                onPress={() => handleFilterSelect('sold')}
              >
                <Text style={[styles.filterChipText, currentFilter === 'sold' && styles.filterChipTextSelected]}>
                  Sold Only
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 20,
    paddingBottom: 32,
    maxHeight: '75%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0F172A',
  },
  closeButton: {
    padding: 4,
  },
  section: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: '#F8FAFC',
  },
  optionSelected: {
    backgroundColor: '#EFF6FF',
    borderWidth: 2,
    borderColor: '#3B82F6',
  },
  optionText: {
    flex: 1,
    fontSize: 15,
    color: '#334155',
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 12,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  filterChip: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  filterChipSelected: {
    backgroundColor: '#EFF6FF',
    borderColor: '#3B82F6',
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },
  filterChipTextSelected: {
    color: '#3B82F6',
  },
});
