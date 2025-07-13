import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import {
    onAuthStateChanged,
    sendPasswordResetEmail,
    signInWithEmailAndPassword
} from 'firebase/auth';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import {
    Alert,
    Button,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { auth, db } from '../services/firebaseConfig';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        // If already logged in, redirect
        router.replace('./tabs/Home');
      }
    });
    return unsubscribe;
  }, []);

  const handleLogin = async () => {
    if (!email || !password) {
      return Alert.alert('Please enter both email and password');
    }

    setLoading(true);

    try {
      const driverRef = collection(db, 'drivers');
      const q = query(driverRef, where('email', '==', email));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        setLoading(false);
        return Alert.alert('Access Denied', 'Email not registered as driver');
      }

      await signInWithEmailAndPassword(auth, email, password);
      setLoading(false);
      router.replace('./tabs/Home');
    } catch (error) {
      setLoading(false);
      Alert.alert('Login Failed', error.message);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) return Alert.alert('Enter your email to reset password');

    try {
      const driverRef = collection(db, 'drivers');
      const q = query(driverRef, where('email', '==', email));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        return Alert.alert('Access Denied', 'Email not registered as driver');
      }

      await sendPasswordResetEmail(auth, email);
      Alert.alert('Reset Link Sent', 'Check your email to reset password');
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Driver Login</Text>

      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        style={styles.input}
      />

      <View style={styles.passwordContainer}>
        <TextInput
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword}
          style={[styles.input, { flex: 1, marginBottom: 0 }]}
        />
        <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
          <Ionicons
            name={showPassword ? 'eye-off' : 'eye'}
            size={24}
            color="gray"
            style={styles.eyeIcon}
          />
        </TouchableOpacity>
      </View>

      <TouchableOpacity onPress={handleForgotPassword}>
        <Text style={styles.forgotText}>Forgot Password?</Text>
      </TouchableOpacity>

      <Button title={loading ? 'Logging in...' : 'Login'} onPress={handleLogin} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    backgroundColor: '#fff'
  },
  title: {
    fontSize: 24,
    marginBottom: 30,
    fontWeight: 'bold',
    textAlign: 'center'
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    marginBottom: 15,
    borderRadius: 6,
    padding: 12
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    marginBottom: 15,
    paddingHorizontal: 10
  },
  eyeIcon: {
    marginLeft: 10
  },
  forgotText: {
    color: '#007AFF',
    marginBottom: 15,
    textAlign: 'right',
    fontSize: 14
  }
});




// import { router } from 'expo-router';
// import { sendPasswordResetEmail, signInWithEmailAndPassword } from 'firebase/auth';
// import { collection, getDocs, query, where } from 'firebase/firestore';
// import { useState } from 'react';
// import { Alert, Button, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
// import { auth, db } from '../services/firebaseConfig';

// export default function Login() {
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [loading, setLoading] = useState(false);

//   const handleLogin = async () => {
//     if (!email || !password) return Alert.alert('Please enter email and password');
//     setLoading(true);

//     try {
//       const driverRef = collection(db, 'drivers');
//       const q = query(driverRef, where('email', '==', email));
//       const querySnapshot = await getDocs(q);

//       if (querySnapshot.empty) {
//         setLoading(false);
//         return Alert.alert('You are not registered as a driver');
//       }

//       await signInWithEmailAndPassword(auth, email, password);
//       setLoading(false);
//       Alert.alert('Login successful');
//       router.replace('./tabs/Home');
//     } catch (error) {
//       setLoading(false);
//       Alert.alert('Login Failed', error.message);
//     }
//   };

//   const handleForgotPassword = async () => {
//   if (!email) {
//     return Alert.alert('Email Required', 'Please enter your email address');
//   }

//   try {
//     // Check if the email exists in the 'drivers' collection
//     const driverRef = collection(db, 'drivers');
//     const q = query(driverRef, where('email', '==', email));
//     const querySnapshot = await getDocs(q);

//     if (querySnapshot.empty) {
//       return Alert.alert('Access Denied', 'This email is not registered as a driver');
//     }

//     // Send reset link if registered
//     await sendPasswordResetEmail(auth, email);
//     Alert.alert('Password Reset Sent', 'A reset link has been sent to your email');
//   } catch (error) {
//     Alert.alert('Error', error.message);
//   }
// };


//   return (
//     <View style={styles.container}>
//       <Text style={styles.title}>Driver Login</Text>
//       <TextInput
//         placeholder="Email"
//         value={email}
//         onChangeText={setEmail}
//         autoCapitalize="none"
//         style={styles.input}
//       />
//       <TextInput
//         placeholder="Password"
//         value={password}
//         onChangeText={setPassword}
//         secureTextEntry
//         style={styles.input}
//       />

//       <TouchableOpacity onPress={handleForgotPassword}>
//         <Text style={styles.forgotText}>Forgot Password?</Text>
//       </TouchableOpacity>

//       <Button title={loading ? 'Logging in...' : 'Login'} onPress={handleLogin} />
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     padding: 20,
//     justifyContent: 'center',
//     backgroundColor: '#fff',
//   },
//   title: {
//     fontSize: 24,
//     marginBottom: 30,
//     fontWeight: 'bold',
//     textAlign: 'center',
//   },
//   input: {
//     borderWidth: 1,
//     borderColor: '#ccc',
//     marginBottom: 15,
//     borderRadius: 6,
//     padding: 12,
//   },
//   forgotText: {
//     color: '#007AFF',
//     marginBottom: 15,
//     textAlign: 'right',
//     fontSize: 14,
//   },
// });
