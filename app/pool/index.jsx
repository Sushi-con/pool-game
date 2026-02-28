import React, { useRef, useState, useEffect, useContext } from 'react'
import { StyleSheet, View, Image, TouchableOpacity, Text } from 'react-native'
import { GameEngine } from 'react-native-game-engine'
import Matter from 'matter-js'
import { buildRack } from '../../pool-components/rack'
import bounds from '../../pool-components/bounds'
import createPockets from '../../pool-components/pockets'
import { Box, Circle, Polygon } from '../../pool-components/renderers'
import DragLine from '../../pool-components/DragLine'
import ShotsCounter from '../../pool-components/ShotsCounter'
import Shop from './shop'
import Items from './items'
import { Ionicons } from '@expo/vector-icons'
import {getItems, insertRun, insertRunItem} from '../../api/api-access'
import {UserContext } from '../../UserContext'

const Home = () => {
  const { currentUser } = useContext(UserContext)
  const engineRef = useRef(Matter.Engine.create())
  const [entities, setEntities] = useState({})
  const [shopVisible, setShopVisible] = useState(false)
  const [itemsVisible, setItemsVisible] = useState(false)
  const [coins, setCoins] = useState(0)
  const [purchasedItems, setPurchasedItems] = useState([])
  const [shotsRemaining, setShotsRemaining] = useState(10)
  const [isAnyBallMoving, setIsAnyBallMoving] = useState(false)
  const [level, setLevel] = useState(1)
  const [ballsPotted, setBallsPotted] = useState(0)
  const [ballsToReRack, setBallsToReRack] = useState(5)
  const [levelComplete, setLevelComplete] = useState(false)
  const [showLevelPrompt, setShowLevelPrompt] = useState(false)
  const entitiesRef = useRef({})
  const [dragLine, setDragLine] = useState({ startX: null, startY: null, endX: null, endY: null })
  const [availableItems, setAvailableItems] = useState([])
  const cueBallStart = { x: 206, y: 200 }
  const cueBallRespawnLock = useRef(false)
  const ballsMovingRef = useRef(false)
  const goldenBallKeyRef = useRef(null)
  const runSubmittedRef = useRef(false)
  const canShoot = shotsRemaining > 0 && !ballsMovingRef.current

  const normalizeItemName = (name) => (name || '').trim().toLowerCase()
  const hasGoldenBall = purchasedItems.some(item => normalizeItemName(item.name) === 'golden ball')
  const hasExtraGloves = purchasedItems.some(item => normalizeItemName(item.name) === 'extra gloves')
  const hasBrokenTally = purchasedItems.some(item => normalizeItemName(item.name) === 'broken tally')
  const getMaxShots = () => 10 + (hasExtraGloves ? 3 : 0)
  const getBallsToReRackTarget = (targetLevel) => {
    const baseTarget = 5 + (targetLevel - 1)
    return Math.max(1, baseTarget - (hasBrokenTally ? 1 : 0))
  }

  const applyGoldenBallToRack = (balls) => {
    balls.forEach(ball => {
      if (ball.label === 'goldenBall') ball.label = 'ball'
    })

    if (!hasGoldenBall || balls.length === 0) {
      goldenBallKeyRef.current = null
      return
    }

    const goldenIndex = Math.floor(Math.random() * balls.length)
    const goldenBall = balls[goldenIndex]
    if (goldenBall?.render) {
      goldenBall.render.fillStyle = '#FFD700'
    }
    goldenBall.label = 'goldenBall'
    goldenBallKeyRef.current = `ball_${goldenIndex}`
  }

  //==Fetch items from API on component mount==//
  useEffect(() => {
    getItems()
      .then(items => setAvailableItems(items))
      .catch(error => console.error('Failed to fetch items:', error))
  }, [])

  useEffect(() => {
    const target = getBallsToReRackTarget(level)
    setBallsToReRack(target)

    if (ballsPotted >= target) {
      setLevelComplete(prevComplete => {
        if (!prevComplete) setShowLevelPrompt(true)
        return true
      })
    }
  }, [purchasedItems, level, ballsPotted, hasBrokenTally, hasExtraGloves, hasGoldenBall])


  const handlePurchaseItem = (item) => {
    if (coins >= item.score && !purchasedItems.some(p => p.id === item.id)) {
      setCoins(coins - item.score)
      setPurchasedItems([...purchasedItems, item])
    }
  }

  const purchasedItemIds = purchasedItems.map(item => item.id)

  const resetGame = () => {
    runSubmittedRef.current = false
    setShotsRemaining(getMaxShots())
    setBallsPotted(0)
    setLevel(1)
    setBallsToReRack(getBallsToReRackTarget(1))
    setLevelComplete(false)
    setShowLevelPrompt(false)
    
    const cueBall = entitiesRef.current?.cueBall?.body
    if (cueBall) {
      Matter.Body.setPosition(cueBall, { ...cueBallStart })
      Matter.Body.setVelocity(cueBall, { x: 0, y: 0 })
      Matter.Body.setAngularVelocity(cueBall, 0)
      Matter.Body.setStatic(cueBall, false)
    }
    setDragLine({ startX: null, startY: null, endX: null, endY: null })
    rerackBalls()
  }

  // Touch handlers for cue ball drag
  const handleTouchStart = (evt) => {
    const touch = evt.nativeEvent.touches[0]
    // Use locationX/locationY which are relative to the view
    const touchPos = { x: touch.locationX, y: touch.locationY }
    const cueBall = entitiesRef.current?.cueBall?.body
    
    if (!cueBall) return
    
    // Check if touch is near cue ball - increased radius for easier grabbing
    const distance = Math.hypot(
      touchPos.x - cueBall.position.x,
      touchPos.y - cueBall.position.y
    )
    
    if (distance < 100) {
      // Lock the ball in place
      Matter.Body.setStatic(cueBall, true)
      Matter.Body.setVelocity(cueBall, { x: 0, y: 0 })
      
      setDragLine({
        startX: cueBall.position.x,
        startY: cueBall.position.y,
        endX: touchPos.x,
        endY: touchPos.y,
      })
    }
  }

  const handleTouchMove = (evt) => {
    if (dragLine.startX === null) return
    
    const touch = evt.nativeEvent.touches[0]
    const touchPos = { x: touch.locationX, y: touch.locationY }
    
    // Update drag line (ball stays at startX, startY)
    setDragLine(prev => ({
      ...prev,
      endX: touchPos.x,
      endY: touchPos.y,
    }))
  }

  const handleTouchEnd = () => {
    if (dragLine.startX === null) return
    
    const cueBall = entitiesRef.current?.cueBall?.body
    
    if (!cueBall) {
      setDragLine({ startX: null, startY: null, endX: null, endY: null })
      return
    }
    
    // Always unlock the ball first
    Matter.Body.setStatic(cueBall, false)
    
    // Only apply force if able to shoot (check ref directly, not stale canShoot)
    if (shotsRemaining <= 0 || ballsMovingRef.current) {
      setDragLine({ startX: null, startY: null, endX: null, endY: null })
      return
    }
    
    // Calculate force in OPPOSITE direction of drag
    const dx = dragLine.startX - dragLine.endX
    const dy = dragLine.startY - dragLine.endY
    
    // Apply force in opposite direction
    const forceMagnitude = 0.08
    Matter.Body.setVelocity(cueBall, {
      x: dx * forceMagnitude,
      y: dy * forceMagnitude
    })
    
    // Decrement shots
    setShotsRemaining(prev => prev - 1)
    
    setDragLine({ startX: null, startY: null, endX: null, endY: null })
  }

  useEffect(() => {
    const engine = engineRef.current
    const world = engine.world
    //==set the gravity to 0 for a top down perspective==//
    world.gravity.y = 0

    //==build the rack and add the balls to the world==//
    const balls = buildRack(Matter)
    applyGoldenBallToRack(balls)

    //==build the bounds==//
    const boundsList = bounds(Matter)
    
    //==create pockets==//
    const pockets = createPockets(Matter)
    
    const cueBall = Matter.Bodies.circle(cueBallStart.x, cueBallStart.y, 7,  {restitution: .98, 
    friction: 0,
    frictionStatic: 0,
    frictionAir: .005,
    isStatic: false,
    label: 'cueBall',
    render: {
        fillStyle: "#fff",
        strokeStyle: '#000',
        lineWidth: 1
    }
  })

    Matter.Composite.add(world, [...balls, cueBall, ...boundsList, ...pockets])
    
    //==Set up collision detection for pockets==//
    Matter.Events.on(engine, 'collisionStart', (event) => {
      event.pairs.forEach((pair) => {
        const { bodyA, bodyB } = pair
        
        //==Check if collision involves a pocket==//
        const pocket = bodyA.label === 'pocket' ? bodyA : bodyB.label === 'pocket' ? bodyB : null
        const ball = bodyA.label === 'pocket' ? bodyB : bodyB.label === 'pocket' ? bodyA : null
        
        if (pocket && ball && ball.label === 'cueBall') {
          if (cueBallRespawnLock.current) return
          cueBallRespawnLock.current = true

          Matter.Body.setStatic(ball, false)
          Matter.Body.setVelocity(ball, { x: 0, y: 0 })
          Matter.Body.setAngularVelocity(ball, 0)
          Matter.Body.setPosition(ball, { ...cueBallStart })
          setDragLine({ startX: null, startY: null, endX: null, endY: null })
          setShotsRemaining(prev => Math.max(prev - 1, 0))

          setTimeout(() => {
            cueBallRespawnLock.current = false
          }, 300)
          return
        }

        if (pocket && ball && ball.label !== 'cueBall') {
          //==Ball entered pocket - move off screen and stop==//
          Matter.Body.setPosition(ball, { x: -500, y: -500 })
          Matter.Body.setVelocity(ball, { x: 0, y: 0 })
          Matter.Body.setAngularVelocity(ball, 0)
          Matter.Body.setStatic(ball, true)
          const goldenBonus = ball.label === 'goldenBall' ? 10 : 0
          setCoins(prev => prev + 10 + goldenBonus) // Award 10 coins per ball (+ bonus)
          
          //==Update progression==//
          setBallsPotted(prev => {
            const newBallsPotted = prev + 1
            if (newBallsPotted >= ballsToReRack) {
              setLevelComplete(prevComplete => {
                if (!prevComplete) setShowLevelPrompt(true)
                return true
              })
            }
            return newBallsPotted
          })
        }
      })
    })

    //==map the balls to an object so it can be passed into the entities object==//
    const mappedBalls = {}
    balls.forEach((ball, index)=>{
      mappedBalls[`ball_${index}`] = {
        body: ball,
        size: ball.circleRadius,
        color: ball.render.fillStyle,
        renderer: Circle
      }
    })
    
    //==map pockets for rendering==//
    //==for dev only==//
    // const mappedPockets = {}
    // pockets.forEach((pocket, index) => {
    //   mappedPockets[`pocket_${index}`] = {
    //     body: pocket,
    //     size: pocket.circleRadius,
    //     color: 'rgba(0, 0, 0, 0.8)',
    //     renderer: Circle
    //   }
    // })

    //==set the Entities object==//
    const newEntities = {
      physics: { engine, world },
      cueBall: {body: cueBall, size: cueBall.circleRadius, color: cueBall.render.fillStyle, renderer: Circle},
      ...mappedBalls,
      // ...mappedPockets
    }
    
    entitiesRef.current = newEntities
    setEntities(newEntities)

    return () => {
      Matter.World.clear(world)
      Matter.Engine.clear(engine)
    }
  }, [])

  useEffect(() => {
    const shouldSubmitRun = shotsRemaining === 0 && !runSubmittedRef.current
    if (!shouldSubmitRun || !currentUser) return

    const submitRun = async () => {
      try {
        runSubmittedRef.current = true
        const run = await insertRun(currentUser.id, coins)
        const runId = run?.id
        if (!runId) return
        console.log(runId, currentUser.firstName)

        // const runItemCalls = purchasedItems.map(item =>
        // {
        //   return insertRunItem(runId, item.id, item.name, currentUser.firstName)
        //}
        // )
        // await Promise.all(runItemCalls)
      } catch (error) {
        console.log(currentUser)
        runSubmittedRef.current = false
        console.error('Failed to submit run:', error)
      }
    }

    submitRun()
  }, [shotsRemaining, coins, purchasedItems, currentUser])

  const physics = (entities, { time }) => {
    const engine = entities.physics.engine
    Matter.Engine.update(engine, time.delta)

    return entities
  }

  const rerackBalls = () => {
    const world = engineRef.current?.world
    if (!world) return

    //==Rebuild the rack with new positions==//
    const newBalls = buildRack(Matter)
    applyGoldenBallToRack(newBalls)
    newBalls.forEach((ball, index) => {
      const key = `ball_${index}`
      if (entitiesRef.current[key]) {
        Matter.Body.setPosition(entitiesRef.current[key].body, ball.position)
        Matter.Body.setVelocity(entitiesRef.current[key].body, { x: 0, y: 0 })
        Matter.Body.setAngularVelocity(entitiesRef.current[key].body, 0)
        Matter.Body.setStatic(entitiesRef.current[key].body, false)
        entitiesRef.current[key].body.label = ball.label || 'ball'
        if (ball.render?.fillStyle) {
          entitiesRef.current[key].body.render.fillStyle = ball.render.fillStyle
          entitiesRef.current[key].color = ball.render.fillStyle
        }
      }
    })

    //==Reset cue ball==//
    const cueBall = entitiesRef.current?.cueBall?.body
    if (cueBall) {
      Matter.Body.setPosition(cueBall, { ...cueBallStart })
      Matter.Body.setVelocity(cueBall, { x: 0, y: 0 })
      Matter.Body.setAngularVelocity(cueBall, 0)
      Matter.Body.setStatic(cueBall, false)
    }

    setDragLine({ startX: null, startY: null, endX: null, endY: null })
  }

  const handleAdvanceLevel = () => {
    const nextLevel = level + 1
    setLevel(nextLevel)
    setBallsPotted(0)
    setShotsRemaining(getMaxShots())
    setLevelComplete(false)
    setShowLevelPrompt(false)
    rerackBalls()
  }

  const handleKeepPlaying = () => {
    setShowLevelPrompt(false)
  }

  if (!entities.physics) return <View style={styles.container} />

  return (
    <View 
      style={styles.container}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
    >
      <Image source={require('../../assets/Pool_Table.png')} style={styles.image} />
      <GameEngine
        style={styles.gameContainer}
        systems={[physics]}
        entities={entities}
      />
      
      <DragLine 
        startX={dragLine.startX}
        startY={dragLine.startY}
        endX={dragLine.endX}
        endY={dragLine.endY}
      />
      
      {/*==Progression Display==*/}
      <View style={styles.levelDisplay}>
        <Text style={styles.levelText}>Level {level}</Text>
        <Text style={styles.progressText}>{ballsPotted}/{ballsToReRack}</Text>
        {levelComplete && (
          <TouchableOpacity
            style={styles.nextLevelInlineButton}
            onPress={handleAdvanceLevel}
          >
            <Text style={styles.nextLevelInlineText}>Next Level</Text>
          </TouchableOpacity>
        )}
      </View>
      
      <ShotsCounter shotsRemaining={shotsRemaining} />
      
      {/*==ui elements for the bottom buttons==*/}
      <View style={styles.bottomButtonBar}>

        {/*==Shop button==*/}
        <TouchableOpacity 
          style={styles.bottomButton}
          onPress={() => setShopVisible(true)}
        >
          <Ionicons name="cash-outline" style={styles.buttonText}></Ionicons>
          <Text style={styles.buttonText}>Shop</Text>
        </TouchableOpacity>
        
        {/*==Items button==*/}
        <TouchableOpacity 
          style={styles.bottomButton}
          onPress={() => setItemsVisible(true)}
        >
          <Ionicons name="list-outline" style={styles.buttonText}></Ionicons>
          <Text style={styles.buttonText}>Items</Text>
        </TouchableOpacity>
      </View>
      
      {/*==Shop modal window==*/}
      <Shop 
        visible={shopVisible} 
        onClose={() => setShopVisible(false)}
        coins={coins}
        onPurchase={handlePurchaseItem}
        availableItems={availableItems}
        purchasedItemIds={purchasedItemIds}
      />

      {/*==Items modal window==*/}
      <Items 
        visible={itemsVisible} 
        onClose={() => setItemsVisible(false)}
        purchasedItems={purchasedItems}
      /> 

      {/*==Level Complete Overlay==*/}
      {showLevelPrompt && (
        <View style={styles.levelCompleteOverlay}>
          <View style={styles.levelCompleteCard}>
            <Text style={styles.levelCompleteTitle}>Level Complete!</Text>
            <Text style={styles.levelCompleteText}>Move to the next level or keep playing.</Text>
            <View style={styles.levelCompleteButtons}>
              <TouchableOpacity
                style={styles.levelCompleteButton}
                onPress={handleAdvanceLevel}
              >
                <Text style={styles.levelCompleteButtonText}>Next Level</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.levelCompleteButtonSecondary}
                onPress={handleKeepPlaying}
              >
                <Text style={styles.levelCompleteButtonSecondaryText}>Keep Playing</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/*==Game Over Overlay==*/}
      {shotsRemaining === 0 && ballsPotted < ballsToReRack && (
        <View style={styles.gameOverOverlay}>
          <View style={styles.gameOverCard}>
            <Text style={styles.gameOverTitle}>Game Over!</Text>
            <Text style={styles.gameOverText}>You potted {ballsPotted} out of {ballsToReRack} balls</Text>
            <Text style={styles.gameOverText}>Try again to reach the next level</Text>
            <TouchableOpacity 
              style={styles.resetButton}
              onPress={resetGame}
            >
              <Text style={styles.resetButtonText}>Reset Game</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  )
}

export default Home

const styles = StyleSheet.create({
  container: { flex: 1 },
  gameContainer: { flex: 1, zIndex: 10 },
  image: {
    zIndex: -1, 
    position: 'absolute', 
    width: 721,
    height: 420,
    transform: [
      {rotate: '90deg'}, 
      {translateY: 155},
      {translateX: 150}
    ]
  },
  bottomButtonBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#f0f0f0',
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    zIndex: 10,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  bottomButton: {
    flex: 1,
    backgroundColor: '#002e5f',
    marginHorizontal: 8,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  levelDisplay: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    transform: [{ translateX: -70 }, { translateY: -30 }],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 46, 95, 0.8)',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 10,
    zIndex: 50,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    opacity: 0.6,
  },
  levelText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 8,
  },
  progressText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  nextLevelInlineButton: {
    marginTop: 6,
    backgroundColor: '#FFD700',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  nextLevelInlineText: {
    color: '#002e5f',
    fontSize: 12,
    fontWeight: '700',
  },
  levelCompleteOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 90,
  },
  levelCompleteCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    paddingVertical: 25,
    paddingHorizontal: 22,
    alignItems: 'center',
    width: '80%',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  levelCompleteTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#002e5f',
    marginBottom: 10,
  },
  levelCompleteText: {
    fontSize: 15,
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },
  levelCompleteButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  levelCompleteButton: {
    backgroundColor: '#002e5f',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  levelCompleteButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  levelCompleteButtonSecondary: {
    backgroundColor: '#FFD700',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  levelCompleteButtonSecondaryText: {
    color: '#002e5f',
    fontSize: 14,
    fontWeight: '700',
  },
  gameOverOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  gameOverCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    paddingVertical: 30,
    paddingHorizontal: 25,
    alignItems: 'center',
    width: '80%',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  gameOverTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#002e5f',
    marginBottom: 15,
  },
  gameOverText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  resetButton: {
    marginTop: 20,
    backgroundColor: '#002e5f',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 8,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
  },
  resetButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
})