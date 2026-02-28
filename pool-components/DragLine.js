import React from 'react'
import { View } from 'react-native'

//==Visual indicator showing drag direction and power for cue ball==//
const DragLine = ({ startX, startY, endX, endY }) => {
  if (startX === null) return null
  
  const dx = endX - startX
  const dy = endY - startY
  const length = Math.hypot(dx, dy)
  const angle = Math.atan2(dy, dx) * (180 / Math.PI)
  
  return (
    <View
      style={{
        position: 'absolute',
        left: startX,
        top: startY,
        width: length,
        height: 3,
        backgroundColor: '#FF0000',
        transform: [{ rotate: `${angle}deg` }],
        transformOrigin: '0 0',
        zIndex: 1000,
      }}
    />
  )
}

export default DragLine
