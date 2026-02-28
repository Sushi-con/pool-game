import React from 'react'
import { View, Text, StyleSheet } from 'react-native'

//==Shows if player can take a shot==//
const ShotStatusIndicator = ({ canShoot }) => {
  return (
    <View style={[styles.container, canShoot ? styles.ready : styles.blocked]}>
      <Text style={styles.text}>{canShoot ? 'Ready to shoot' : 'You can not shoot'}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    transform: [{ translateX: -70 }, { translateY: 20 }],
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    zIndex: 100,
  },
  ready: {
    backgroundColor: 'rgba(30, 136, 84, 0.9)',
    opacity: .5,
  },
  blocked: {
    backgroundColor: 'rgba(176, 39, 35, 0.9)',
    opacity: .5,
  },
  text: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  }
})

export default ShotStatusIndicator
