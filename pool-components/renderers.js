import React from 'react'
import { View } from 'react-native'

//==Renderer for rectangle physics bodies==//
export const Box = ({ body, size, color }) => {
  const width = size[0]
  const height = size[1]
  const x = body.position.x - width / 2
  const y = body.position.y - height / 2
  return (
    <View style={{
      position: 'absolute',
      left: x,
      top: y,
      width,
      height,
      backgroundColor: color,
      transform: [{ rotate: `${body.angle}rad` }]
    }} />
  )
}

//==Renderer for circle physics bodies==//
export const Circle = ({ body, size, color }) => {
  const radius = size
  const x = body.position.x - radius
  const y = body.position.y - radius
  return (
    <View style={{
      position: 'absolute',
      left: x,
      top: y,
      width: radius * 2,
      height: radius * 2,
      borderRadius: radius,
      backgroundColor: color,
    }} />
  )
}

//==Renderer for trapezoids and other polygon physics bodies==//
export const Polygon = ({ body, color = 'rgba(139, 69, 19, 0.5)' }) => {
  if (!body.vertices) return null
  
  // Find bounding box of the polygon
  const minX = Math.min(...body.vertices.map(v => v.x))
  const minY = Math.min(...body.vertices.map(v => v.y))
  const maxX = Math.max(...body.vertices.map(v => v.x))
  const maxY = Math.max(...body.vertices.map(v => v.y))
  
  const width = maxX - minX
  const height = maxY - minY
  
  // Create border style to approximate trapezoid shape
  return (
    <View
      style={{
        position: 'absolute',
        left: minX,
        top: minY,
        width,
        height,
        backgroundColor: color,
        transform: [{ rotate: `${body.angle}rad` }],
      }}
    />
  )
}
