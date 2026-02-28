import { StyleSheet, Text, View } from 'react-native'
import { Colors, Fonts, Spacing } from '../Theme'

const CustomScreen = ({style, ...props}) => {
  return (
    <View style={[styles.container, style]} {...props} />
  )
}

export default CustomScreen

const styles = StyleSheet.create({
  container:{
    backgroundColor: Colors.screenBackground,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  }
})