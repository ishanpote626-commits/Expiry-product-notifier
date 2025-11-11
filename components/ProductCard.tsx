import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Trash2, Calendar, Package, Edit2, Minus, Plus, CheckCircle2 } from 'lucide-react-native';
import { Product } from '../services/storage';
import { notificationService } from '../services/notifications';

interface ProductCardProps {
  product: Product;
  onDelete: (id: string) => void;
  onEdit: (product: Product) => void;
  onUpdateStock: (id: string, newStock: number) => void;
  onMarkSold: (id: string) => void;
}

export default function ProductCard({ product, onDelete, onEdit, onUpdateStock, onMarkSold }: ProductCardProps) {
  const expiryStatus = notificationService.getExpiryStatus(product.expiryDate);

  const handleDelete = () => {
    Alert.alert(
      'Delete Product',
      `Are you sure you want to delete "${product.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => onDelete(product.id),
        },
      ]
    );
  };

  const handleMarkSold = () => {
    Alert.alert(
      'Mark as Sold',
      `Mark "${product.name}" as sold?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Mark Sold',
          onPress: () => onMarkSold(product.id),
        },
      ]
    );
  };

  const handleIncreaseStock = () => {
    onUpdateStock(product.id, product.stock + 1);
  };

  const handleDecreaseStock = () => {
    if (product.stock > 0) {
      onUpdateStock(product.id, product.stock - 1);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <View style={[
      styles.card,
      { borderLeftColor: product.isSold ? '#9CA3AF' : expiryStatus.color },
      product.isSold && styles.soldCard
    ]}>
      <View style={styles.cardContent}>
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Package color={product.isSold ? '#9CA3AF' : '#475569'} size={20} />
            <Text style={[styles.name, product.isSold && styles.soldText]} numberOfLines={1}>
              {product.name}
            </Text>
            {product.isSold && (
              <View style={styles.soldBadge}>
                <Text style={styles.soldBadgeText}>SOLD</Text>
              </View>
            )}
          </View>
          <View style={styles.actionButtons}>
            {!product.isSold && (
              <TouchableOpacity onPress={() => onEdit(product)} style={styles.actionButton}>
                <Edit2 color="#3B82F6" size={20} />
              </TouchableOpacity>
            )}
            <TouchableOpacity onPress={handleDelete} style={styles.actionButton}>
              <Trash2 color="#DC2626" size={20} />
            </TouchableOpacity>
          </View>
        </View>

        {product.category ? (
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{product.category}</Text>
          </View>
        ) : null}

        <View style={styles.stockRow}>
          <Text style={styles.stockLabel}>Stock:</Text>
          {!product.isSold ? (
            <View style={styles.stockControls}>
              <TouchableOpacity
                onPress={handleDecreaseStock}
                style={[styles.stockButton, product.stock === 0 && styles.stockButtonDisabled]}
                disabled={product.stock === 0}
              >
                <Minus color={product.stock === 0 ? '#CBD5E1' : '#3B82F6'} size={16} />
              </TouchableOpacity>
              <Text style={styles.stockValue}>{product.stock}</Text>
              <TouchableOpacity onPress={handleIncreaseStock} style={styles.stockButton}>
                <Plus color="#3B82F6" size={16} />
              </TouchableOpacity>
            </View>
          ) : (
            <Text style={styles.stockValue}>{product.stock}</Text>
          )}
        </View>

        <View style={styles.dateRow}>
          <Calendar color="#64748B" size={16} />
          <Text style={styles.dateLabel}>Expires: </Text>
          <Text style={styles.dateValue}>{formatDate(product.expiryDate)}</Text>
        </View>

        {!product.isSold && (
          <View style={[styles.statusBadge, { backgroundColor: expiryStatus.color + '15' }]}>
            <View style={[styles.statusDot, { backgroundColor: expiryStatus.color }]} />
            <Text style={[styles.statusText, { color: expiryStatus.color }]}>
              {expiryStatus.label}
            </Text>
          </View>
        )}

        {product.notes ? (
          <Text style={styles.notes} numberOfLines={2}>{product.notes}</Text>
        ) : null}

        {!product.isSold && (
          <TouchableOpacity style={styles.markSoldButton} onPress={handleMarkSold}>
            <CheckCircle2 color="#10B981" size={18} />
            <Text style={styles.markSoldText}>Mark as Sold</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  soldCard: {
    opacity: 0.7,
  },
  cardContent: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    marginRight: 8,
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    flex: 1,
  },
  soldText: {
    textDecorationLine: 'line-through',
    color: '#9CA3AF',
  },
  soldBadge: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  soldBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#6B7280',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 4,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 12,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4F46E5',
  },
  stockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  stockLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
  },
  stockControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    padding: 4,
  },
  stockButton: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#E0F2FE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stockButtonDisabled: {
    backgroundColor: '#F1F5F9',
  },
  stockValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    minWidth: 30,
    textAlign: 'center',
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 4,
  },
  dateLabel: {
    fontSize: 14,
    color: '#64748B',
  },
  dateValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 6,
    marginBottom: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '700',
  },
  notes: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 18,
    marginBottom: 12,
  },
  markSoldButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#ECFDF5',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  markSoldText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#10B981',
  },
});
