import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
 
 
axios.defaults.baseURL = "https://api.sushi-dev.com/" // MAKE SURE TO SET THE BASE URL TO YOUR API URL
 
 
 
// You can 'intercept' all requests made by ax, and add your own headers to the request
// Here we're adding the Authorization header so that the server can keep the session going
// NOTE: axios uses all lowercase letters for headers!
axios.interceptors.request.use(async request => {
  
  // get the token from AsyncStorage
  const jwtToken = await AsyncStorage.getItem("jwtToken");
  
  if(jwtToken){
    // set the Authorization header value with the token
    request.headers['authorization'] = "Bearer " + jwtToken;
    console.log("Adding token to Authorization header:" + jwtToken);
  }
  return request;
});
 
 
export default axios