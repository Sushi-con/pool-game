import { StyleSheet, Text, View, Modal, TouchableOpacity, ScrollView, Alert } from 'react-native'
import React from 'react'

const Shop = ({ visible, onClose, coins, onPurchase, availableItems, purchasedItemIds }) => {
  const handlePurchase = (item) => {
    if (coins >= item.score) {
      onPurchase(item)
      Alert.alert('Success', `Purchased ${item.name} for $${item.score}!`)
    } else {
      Alert.alert('Insufficient Coins', `You need $${item.score - coins} more coins`)
    }
  }

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
    >
      <View style={styles.backdrop}>
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Shop</Text>
              <Text style={styles.coins}>Coins: ${coins}</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.content}>
            {availableItems.map(item => {
              const isPurchased = purchasedItemIds.includes(item.id)
              return (
                <View key={item.id} style={styles.itemCard}>
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemName}>{item.name}</Text>
                    {item.description && <Text style={styles.itemDescription}>{item.description}</Text>}
                    <Text style={styles.itemPrice}>${item.score}</Text>
                  </View>
                  <TouchableOpacity 
                    style={[
                      styles.buyButton, 
                      isPurchased && styles.buyButtonDisabled,
                      coins < item.score && !isPurchased && styles.buyButtonDisabled
                    ]}
                    onPress={() => handlePurchase(item)}
                    disabled={isPurchased || coins < item.score}
                  >
                    <Text style={styles.buyButtonText}>
                      {isPurchased ? '✓ Owned' : 'Buy'}
                    </Text>
                  </TouchableOpacity>
                </View>
              )
            })}
          </ScrollView>
          
          <TouchableOpacity onPress={onClose} style={styles.closeButtonLarge}>
            <Text style={styles.closeButtonText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  )
}

export default Shop

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 20,
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  coins: {
    fontSize: 14,
    color: '#FFB800',
    fontWeight: 'bold',
    marginTop: 4,
  },
  closeButton: {
    padding: 5,
  },
  closeText: {
    fontSize: 20,
    color: '#999',
  },
  content: {
    marginVertical: 15,
  },
  itemCard: {
    backgroundColor: '#f5f5f5',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  itemDescription: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    fontStyle: 'italic',
  },
  itemPrice: {
    fontSize: 14,
    color: '#FFB800',
    marginTop: 6,
    fontWeight: 'bold',
  },
  buyButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 6,
  },
  buyButtonDisabled: {
    backgroundColor: '#ccc',
  },
  buyButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  closeButtonLarge: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
})