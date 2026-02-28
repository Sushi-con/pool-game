import { StyleSheet, Text, View, ImageBackground, TouchableOpacity } from 'react-native'
import { Link } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'

const Home = () => {
  return (
    <View style={styles.container}>
      <ImageBackground
        source={require('../assets/Pool_Table.png')}
        style={styles.backgroundImage}
        imageStyle={{ opacity: 0.1 }}
      >
        <View style={styles.content}>
          {/* Header with icon */}
          <View style={styles.headerSection}>
            <Ionicons name="golf" size={80} color="#002e5f" />
            <Text style={styles.title}>Rouge Pool</Text>
          </View>

          {/* Description card */}
          <View style={styles.descriptionCard}>
            <Text style={styles.descriptionTitle}>Welcome!</Text>
            <Text style={styles.descriptionText}>
              Experience an immersive pool game built with React Native, react-native-game-engine, and Matter.js physics engine.
            </Text>
            <Text style={styles.descriptionSubtext}>
              This is a learning project featuring realistic ball physics, pocket detection, coin rewards, and a shop system.
            </Text>
          </View>

          {/* Features section */}
          <View style={styles.featuresSection}>
            <Text style={styles.featuresTitle}>Features</Text>
            <FeatureItem icon="ball" text="Realistic Pool Physics" />
            <FeatureItem icon="cash" text="Earn Coins by Potting Balls" />
            <FeatureItem icon="cart" text="Shop & Inventory System" />
            <FeatureItem icon="settings" text="Limited Shots Challenge" />
          </View>

          {/* Play button */}
          <Link href="./pool" asChild>
            <TouchableOpacity style={styles.playButton}>
              <Ionicons name="play" size={24} color="white" />
              <Text style={styles.playButtonText}>Play Game</Text>
            </TouchableOpacity>
          </Link>
        </View>
      </ImageBackground>
    </View>
  )
}

const FeatureItem = ({ icon, text }) => (
  <View style={styles.featureItem}>
    <Ionicons name={icon} size={20} color="#002e5f" />
    <Text style={styles.featureText}>{text}</Text>
  </View>
)

export default Home

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  backgroundImage: {
    flex: 1,
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 40,
    justifyContent: 'space-between',
  },
  headerSection: {
    alignItems: 'center',
    marginTop: 20,
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#002e5f',
    marginTop: 12,
    textAlign: 'center',
  },
  descriptionCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  descriptionTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#002e5f',
    marginBottom: 12,
  },
  descriptionText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#333',
    marginBottom: 12,
  },
  descriptionSubtext: {
    fontSize: 14,
    lineHeight: 21,
    color: '#666',
    fontStyle: 'italic',
  },
  featuresSection: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 12,
    padding: 16,
    marginVertical: 20,
  },
  featuresTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#002e5f',
    marginBottom: 12,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  featureText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 12,
    fontWeight: '500',
  },
  playButton: {
    backgroundColor: '#002e5f',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  playButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: 'white',
    marginLeft: 12,
  },
})