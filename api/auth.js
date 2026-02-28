import axios from "./axios-config";
import AsyncStorage from "@react-native-async-storage/async-storage";
 
 
export function login(email, password){
  return axios.post("auth/login",{email, password})
    .then(async resp => {
      // get the access token from the Authorization header
      const authorizationHeader = resp.headers["authorization"];
      const token = authorizationHeader.substring('Bearer '.length);
      // store the token in AsyncStorag
      await AsyncStorage.setItem('jwtToken', token);
      // return the user data (which will be in the body of the response)
      const user = resp.data;
      return user;
    });
}
 
 
export async function logout() {
  await AsyncStorage.removeItem("jwtToken");
}