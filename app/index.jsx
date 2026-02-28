import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, TextInput, Button, Image} from 'react-native';
import Logo from '../assets/8_Ball.png';
import CustomScreen from '../components/CustomScreen';
import CustomText from '../components/CustomText';
import Spacer from '../components/Spacer';
import CustomButton from '../components/CustomButton'; 
import { login } from '../api/auth';
import { useState } from 'react';
 
 
/////////////////
import { useContext } from 'react';
import { UserContext } from '../UserContext';
import { useRouter } from 'expo-router';
 
 
export default function Login() {
 
 
  const [email, setEmail] = useState('john@doe.com');
  const [password, setPassword] = useState('test123');
  /////////////////////////////////
  const { setCurrentUser } = useContext(UserContext);
  const router = useRouter();
 
 
  async function handleLogin(){
    console.log("Logging in with email:", email, "and password:", password);
    try{
      const user = await login(email, password);
      //////////////////////////////
      console.log(user)
      setCurrentUser(user);
      router.replace('/Home');
    } catch (error) {
      console.error("Login failed:", error);
    }
  }
 
 
  return (
    <CustomScreen>
      {/* MAKE SURE TO USE A DIFFERENT LOGO IMAGE */}
      <Image source={Logo} style={{ width: 100, height: 100, marginBottom: 20 }} />
      <CustomText title>Rouge Pool</CustomText>
      <Text>Please sign-in or create an account</Text>
      <Spacer height={40} />
 
 
      <CustomText style={styles.label}>Email</CustomText>
      <TextInput placeholder="Enter your email" style={styles.input} value={email} onChangeText={setEmail} />
      <CustomText style={styles.label}>Password</CustomText>
      <TextInput placeholder="Enter your password" style={styles.input} secureTextEntry value={password} onChangeText={setPassword} />
      
      <CustomButton 
        style={{margin: 20, width: '80%'}}
        onPress={handleLogin}>                                   
        <Text style={{color: 'white', textAlign: 'center', fontWeight: 'bold'}}>Login</Text>
      </CustomButton>
 
 
      <StatusBar style="auto" />
    </CustomScreen>
  );
}
 
 
const styles = StyleSheet.create({
  input: {
    height: 40,
    borderColor: 'gray',
    borderWidth: 1,
    marginBottom: 10,
    width: '80%',
    paddingHorizontal: 10,
  },
  label:{
    marginBottom: 5,
    fontWeight: 'bold',
    alignItems: 'flex-start',
    width: '80%',
  }
 
 
});