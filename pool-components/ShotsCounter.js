import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'

//==Display showing remaining shots available==//
const ShotsCounter = ({ shotsRemaining }) => {
  return (
    <View style={styles.shotsCounter}>
      <Text style={styles.shotsText}>Shots: {shotsRemaining}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  shotsCounter: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    transform: [{ translateX: -70 }, { translateY: -80 }],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 10,
    zIndex: 100,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    opacity: .5,
  },
  shotsText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
  },
})

export default ShotsCounter
