import { createContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
 
 
export const UserContext = createContext(null);
 
 
export const UserProvider = ({ children }) => {
 
 
    const [currentUser, setCurrentUser] = useState(async () => {
        const user = await AsyncStorage.getItem("currentUser");
        return user ? JSON.parse(user) : null;
    });
 
 
    // On currentUser state change, update the AsyncStorage accordingly
    useEffect(() => {
        if(currentUser){
            AsyncStorage.setItem("currentUser", JSON.stringify(currentUser))
        }else{
            AsyncStorage.removeItem('currentUser');
        }
    }, [currentUser]);
 
 
    return (
        <UserContext.Provider value={{ currentUser, setCurrentUser }}>
            {children}
        </UserContext.Provider>
    );
}