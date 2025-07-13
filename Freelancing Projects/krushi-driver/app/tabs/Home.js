// File: app/(tabs)/home.js

import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Image,
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { io } from 'socket.io-client';

const socket = io('http://localhost:3000'); // 🔁 change to your IP if on real device

export default function Home() {
  const [driverInfo, setDriverInfo] = useState({
    name: 'Prasad Rathod',
    id: 'DR1234',
    vehicleNumber: 'MH12AB1234',
    location: 'Mumbai, India',
  });

  const [onDuty, setOnDuty] = useState(true);
  const [tripRequests, setTripRequests] = useState([]);

  useEffect(() => {
    if (onDuty) {
      setTripRequests([
        {
          id: 1,
          clientName: 'Ramesh',
          luggageType: 'Soyabin',
          weight: '200 kg',
          pickupLocation: 'Aadat, Latur 413512',
          dropLocation: 'Ausa 25km',
          departureTime: '20 Feb, 05:00 PM',
          cost: 'Rs 10000',
        },
        {
          id: 2,
          clientName: 'Suresh',
          luggageType: 'Cotton',
          weight: '150 kg',
          pickupLocation: 'Murud, Latur',
          dropLocation: 'Nilanga',
          departureTime: '20 Feb, 07:00 PM',
          cost: 'Rs 8000',
        },
      ]);
    } else {
      setTripRequests([]);
    }
  }, [onDuty]);

  // ✅ Socket connection
  useEffect(() => {
    socket.on('connect', () => {
      console.log('🟢 Connected to socket server:', socket.id);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  // ✅ Location tracking when ON DUTY
  useEffect(() => {
    let interval;

    const startLocationTracking = async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.log('📛 Location permission not granted');
        return;
      }

      interval = setInterval(async () => {
        const location = await Location.getCurrentPositionAsync({});
        const { latitude, longitude } = location.coords;

        // Send to server
        socket.emit('location-update', {
          driverId: driverInfo.id,
          lat: latitude,
          lng: longitude,
        });

        console.log('📍 Sent location:', latitude, longitude);
      }, 5000);
    };

    if (onDuty) startLocationTracking();
    return () => clearInterval(interval);
  }, [onDuty]);

  const handleAccept = (id) => {
    console.log(`Trip ${id} accepted`);
    router.push('/(driver)/accept');
  };

  const handleDecline = (id) => {
    console.log(`Trip ${id} declined`);
    setTripRequests((prev) => prev.filter((trip) => trip.id !== id));
  };

  const handleNegotiate = () => {
    router.push('/(driver)/negotiate');
  };

  return (
    <View style={styles.fullScreen}>
      {/* 🧑‍✈️ Driver Info Section */}
      <View style={styles.driverInfoSection}>
        <ImageBackground
          source={require('../../assets/images/bg3.jpg')}
          style={StyleSheet.absoluteFill}
          imageStyle={{ borderBottomRightRadius: 20, borderBottomLeftRadius: 20 }}
        >
          <View style={styles.overlay} />
        </ImageBackground>
        <View style={styles.driverInfoContainer}>
          <View style={styles.locationBox}>
            <Ionicons name="location" size={20} color="#fff" />
            <Text style={styles.locationText}>{driverInfo.location}</Text>
          </View>
          <View style={styles.detailsBox}>
            <Text style={styles.driverText}>Welcome, {driverInfo.name}</Text>
            <Text style={styles.driverSubText}>ID: {driverInfo.id}</Text>
            <Text style={styles.driverSubText}>Vehicle: {driverInfo.vehicleNumber}</Text>
          </View>
        </View>
      </View>

      {/* 🔘 Duty Toggle + Quick Access */}
      <View style={styles.stickyArea}>
        <View style={styles.dutyToggleRow}>
          <TouchableOpacity
            style={[styles.dutyButton, !onDuty && styles.offDuty]}
            onPress={() => setOnDuty(false)}
          >
            <Text style={{ color: !onDuty ? 'white' : 'black' }}>OFF DUTY</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.dutyButton, onDuty && styles.onDuty]}
            onPress={() => setOnDuty(true)}
          >
            <Text style={{ color: onDuty ? 'white' : 'black' }}>ON DUTY</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.boxContainer}>
          <TouchableOpacity style={styles.box} onPress={() => router.push('/(driver)/TripRequests')}>
            <Ionicons name="list" size={24} color="orange" />
            <Text style={styles.boxTitle}>Trip Requests</Text>
            <Text style={styles.boxText}>See trips requested by clients.</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.box} onPress={() => router.push('/(driver)/tripHistory')}>
            <Ionicons name="time" size={24} color="crimson" />
            <Text style={styles.boxTitle}>Trip History</Text>
            <Text style={styles.boxText}>View completed and past trips.</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.box} onPress={() => router.push('/(driver)/support')}>
            <Ionicons name="help-circle" size={24} color="dodgerblue" />
            <Text style={styles.boxTitle}>Support</Text>
            <Text style={styles.boxText}>Contact help desk or support.</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 📋 Trip Cards */}
      <ScrollView contentContainerStyle={styles.tripScroll}>
        {onDuty && tripRequests.length > 0 ? (
          tripRequests.map((trip) => (
            <View key={trip.id} style={styles.tripCard}>
              <Text style={styles.tripTitle}>
                Would you like to take this trip? / तुम्हाला ही ट्रिप घ्यायला आवडेल का?
              </Text>
              <View style={styles.tripDetailsRow}>
                <Image
                  source={require('../../assets/images/bg.jpg')}
                  style={styles.avatar}
                />
                <View>
                  <Text style={styles.clientName}>{trip.clientName}</Text>
                  <Text>Luggage: {trip.luggageType}</Text>
                  <Text>Weight: {trip.weight}</Text>
                  <Text>Pickup: {trip.pickupLocation}</Text>
                  <Text>Drop: {trip.dropLocation}</Text>
                  <Text>Departure: {trip.departureTime}</Text>
                  <Text>Cost: {trip.cost}</Text>
                </View>
              </View>
              <View style={styles.actionButtons}>
                <TouchableOpacity
                  onPress={() => handleAccept(trip.id)}
                  style={styles.acceptButton}
                >
                  <Text style={{ color: 'white' }}>Accept</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleNegotiate} style={styles.negotiateButton}>
                  <Text style={{ color: 'black' }}>Negotiate</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleDecline(trip.id)}
                  style={styles.declineButton}
                >
                  <Text style={{ color: 'white' }}>Decline</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.placeholderText}>No trip requests available</Text>
        )}
      </ScrollView>
    </View>
  );
}

// (styles same as your current one, no changes made)

const styles = StyleSheet.create({
  fullScreen: { flex: 1, backgroundColor: '#fff' },
  driverInfoSection: {
    height: '25%',
    borderBottomRightRadius: 20,
    borderBottomLeftRadius: 20,
    overflow: 'hidden',
    justifyContent: 'flex-start',
    padding: 16,
    backgroundColor: '#000',
    position: 'relative',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  driverInfoContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  locationBox: { flex: 1 },
  locationText: { color: '#fff', fontSize: 14, marginTop: 6 },
  detailsBox: { flex: 1, alignItems: 'flex-end', marginBottom: '-32%' },
  driverText: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  driverSubText: { color: '#eee', fontSize: 14 },
  stickyArea: { padding: 16, backgroundColor: '#fff' },
  dutyToggleRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 15,
  },
  dutyButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 17,
    backgroundColor: '#eee',
  },
  offDuty: { backgroundColor: 'red' },
  onDuty: { backgroundColor: '#3cb371' },
  boxContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  box: {
    width: '30%',
    backgroundColor: '#f5f5f5',
    padding: 5,
    borderRadius: 16,
    alignItems: 'center',
    elevation: 2,
  },
  boxTitle: { fontWeight: 'bold', marginTop: 8 },
  boxText: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
    color: '#777',
  },
  tripScroll: {
    padding: 16,
    paddingBottom: 80,
  },
  tripCard: {
    backgroundColor: '#eafae5',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    elevation: 4,
  },
  tripTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  tripDetailsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  clientName: {
    fontWeight: 'bold',
    fontSize: 18,
    marginBottom: 4,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 10,
  },
  acceptButton: {
    backgroundColor: 'green',
    padding: 10,
    borderRadius: 8,
  },
  negotiateButton: {
    backgroundColor: 'orange',
    padding: 10,
    borderRadius: 8,
  },
  declineButton: {
    backgroundColor: 'crimson',
    padding: 10,
    borderRadius: 8,
  },
  placeholderText: {
    textAlign: 'center',
    color: '#888',
    marginTop: 20,
  },
});




// // File: app/(tabs)/home.js
// import { Ionicons } from '@expo/vector-icons';
// import { router } from 'expo-router';
// import { useEffect, useState } from 'react';
// import {
//   Image,
//   ImageBackground,
//   ScrollView,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
// } from 'react-native';

// export default function Home() {
//   const [driverInfo, setDriverInfo] = useState({
//     name: 'Prasad Rathod',
//     id: 'DR1234',
//     vehicleNumber: 'MH12AB1234',
//     location: 'Mumbai, India',
//   });

//   const [onDuty, setOnDuty] = useState(true);
//   const [tripRequests, setTripRequests] = useState([]);

//   useEffect(() => {
//     if (onDuty) {
//       setTripRequests([
//         {
//           id: 1,
//           clientName: 'Ramesh',
//           luggageType: 'Soyabin',
//           weight: '200 kg',
//           pickupLocation: 'Aadat, Latur 413512',
//           dropLocation: 'Ausa 25km',
//           departureTime: '20 Feb, 05:00 PM',
//           cost: 'Rs 10000',
//         },
//         {
//           id: 2,
//           clientName: 'Suresh',
//           luggageType: 'Cotton',
//           weight: '150 kg',
//           pickupLocation: 'Murud, Latur',
//           dropLocation: 'Nilanga',
//           departureTime: '20 Feb, 07:00 PM',
//           cost: 'Rs 8000',
//         },
//       ]);
//     } else {
//       setTripRequests([]);
//     }
//   }, [onDuty]);

//   const handleAccept = (id) => {
//     console.log(`Trip ${id} accepted`);
//     router.push('/(driver)/accept');
//   };

//   const handleDecline = (id) => {
//     console.log(`Trip ${id} declined`);
//     setTripRequests((prev) => prev.filter((trip) => trip.id !== id));
//   };

//   const handleNegotiate = () => {
//     router.push('/(driver)/negotiate');
//   };

//   return (
//     <View style={styles.fullScreen}>
//       {/* 🧑‍✈️ Driver Info Section */}
//       <View style={styles.driverInfoSection}>
//         <ImageBackground
//           source={require('../../assets/images/bg3.jpg')}
//           style={StyleSheet.absoluteFill}
//           imageStyle={{ borderBottomRightRadius: 20, borderBottomLeftRadius: 20 }}
//         >
//           <View style={styles.overlay} />
//         </ImageBackground>
//         <View style={styles.driverInfoContainer}>
//           <View style={styles.locationBox}>
//             <Ionicons name="location" size={20} color="#fff" />
//             <Text style={styles.locationText}>{driverInfo.location}</Text>
//           </View>
//           <View style={styles.detailsBox}>
//             <Text style={styles.driverText}>Welcome, {driverInfo.name}</Text>
//             <Text style={styles.driverSubText}>ID: {driverInfo.id}</Text>
//             <Text style={styles.driverSubText}>Vehicle: {driverInfo.vehicleNumber}</Text>
//           </View>
//         </View>
//       </View>

//       {/* 🔘 Duty Toggle + Quick Access */}
//       <View style={styles.stickyArea}>
//         <View style={styles.dutyToggleRow}>
//           <TouchableOpacity
//             style={[styles.dutyButton, !onDuty && styles.offDuty]}
//             onPress={() => setOnDuty(false)}
//           >
//             <Text style={{ color: !onDuty ? 'white' : 'black' }}>OFF DUTY</Text>
//           </TouchableOpacity>
//           <TouchableOpacity
//             style={[styles.dutyButton, onDuty && styles.onDuty]}
//             onPress={() => setOnDuty(true)}
//           >
//             <Text style={{ color: onDuty ? 'white' : 'black' }}>ON DUTY</Text>
//           </TouchableOpacity>
//         </View>

//         <View style={styles.boxContainer}>
//           <TouchableOpacity style={styles.box} onPress={() => router.push('/(driver)/TripRequests')}>
//             <Ionicons name="list" size={24} color="orange" />
//             <Text style={styles.boxTitle}>Trip Requests</Text>
//             <Text style={styles.boxText}>See trips requested by clients.</Text>
//           </TouchableOpacity>
//           <TouchableOpacity style={styles.box} onPress={() => router.push('/(driver)/tripHistory')}>
//             <Ionicons name="time" size={24} color="crimson" />
//             <Text style={styles.boxTitle}>Trip History</Text>
//             <Text style={styles.boxText}>View completed and past trips.</Text>
//           </TouchableOpacity>
//           <TouchableOpacity style={styles.box} onPress={() => router.push('/(driver)/support')}>
//             <Ionicons name="help-circle" size={24} color="dodgerblue" />
//             <Text style={styles.boxTitle}>Support</Text>
//             <Text style={styles.boxText}>Contact help desk or support.</Text>
//           </TouchableOpacity>
//         </View>
//       </View>

//       {/* 📋 Trip Cards */}
//       <ScrollView contentContainerStyle={styles.tripScroll}>
//         {onDuty && tripRequests.length > 0 ? (
//           tripRequests.map((trip) => (
//             <View key={trip.id} style={styles.tripCard}>
//               <Text style={styles.tripTitle}>
//                 Would you like to take this trip? / तुम्हाला ही ट्रिप घ्यायला आवडेल का?
//               </Text>
//               <View style={styles.tripDetailsRow}>
//                 <Image
//                   source={require('../../assets/images/bg.jpg')}
//                   style={styles.avatar}
//                 />
//                 <View>
//                   <Text style={styles.clientName}>{trip.clientName}</Text>
//                   <Text>Luggage: {trip.luggageType}</Text>
//                   <Text>Weight: {trip.weight}</Text>
//                   <Text>Pickup: {trip.pickupLocation}</Text>
//                   <Text>Drop: {trip.dropLocation}</Text>
//                   <Text>Departure: {trip.departureTime}</Text>
//                   <Text>Cost: {trip.cost}</Text>
//                 </View>
//               </View>
//               <View style={styles.actionButtons}>
//                 <TouchableOpacity
//                   onPress={() => handleAccept(trip.id)}
//                   style={styles.acceptButton}
//                 >
//                   <Text style={{ color: 'white' }}>Accept</Text>
//                 </TouchableOpacity>
//                 <TouchableOpacity onPress={handleNegotiate} style={styles.negotiateButton}>
//                   <Text style={{ color: 'black' }}>Negotiate</Text>
//                 </TouchableOpacity>
//                 <TouchableOpacity
//                   onPress={() => handleDecline(trip.id)}
//                   style={styles.declineButton}
//                 >
//                   <Text style={{ color: 'white' }}>Decline</Text>
//                 </TouchableOpacity>
//               </View>
//             </View>
//           ))
//         ) : (
//           <Text style={styles.placeholderText}>No trip requests available</Text>
//         )}
//       </ScrollView>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   fullScreen: { flex: 1, backgroundColor: '#fff' },
//   driverInfoSection: {
//     height: '25%',
//     borderBottomRightRadius: 20,
//     borderBottomLeftRadius: 20,
//     overflow: 'hidden',
//     justifyContent: 'flex-start',
//     padding: 16,
//     backgroundColor: '#000',
//     position: 'relative',
//   },
//   overlay: {
//     ...StyleSheet.absoluteFillObject,
//     backgroundColor: 'rgba(0,0,0,0.4)',
//   },
//   driverInfoContainer: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'flex-end',
//   },
//   locationBox: { flex: 1 },
//   locationText: { color: '#fff', fontSize: 14, marginTop: 6 },
//   detailsBox: { flex: 1, alignItems: 'flex-end', marginBottom: '-32%' },
//   driverText: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
//   driverSubText: { color: '#eee', fontSize: 14 },
//   stickyArea: { padding: 16, backgroundColor: '#fff' },
//   dutyToggleRow: {
//     flexDirection: 'row',
//     justifyContent: 'center',
//     gap: 10,
//     marginBottom: 15,
//   },
//   dutyButton: {
//     paddingHorizontal: 20,
//     paddingVertical: 10,
//     borderRadius: 17,
//     backgroundColor: '#eee',
//   },
//   offDuty: { backgroundColor: 'red' },
//   onDuty: { backgroundColor: '#3cb371' },
//   boxContainer: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//   },
//   box: {
//     width: '30%',
//     backgroundColor: '#f5f5f5',
//     padding: 5,
//     borderRadius: 16,
//     alignItems: 'center',
//     elevation: 2,
//   },
//   boxTitle: { fontWeight: 'bold', marginTop: 8 },
//   boxText: {
//     fontSize: 12,
//     textAlign: 'center',
//     marginTop: 4,
//     color: '#777',
//   },
//   tripScroll: {
//     padding: 16,
//     paddingBottom: 80,
//   },
//   tripCard: {
//     backgroundColor: '#eafae5',
//     borderRadius: 16,
//     padding: 16,
//     marginBottom: 20,
//     elevation: 4,
//   },
//   tripTitle: {
//     fontSize: 16,
//     fontWeight: 'bold',
//     marginBottom: 10,
//   },
//   tripDetailsRow: {
//     flexDirection: 'row',
//     gap: 12,
//     marginBottom: 16,
//   },
//   avatar: {
//     width: 60,
//     height: 60,
//     borderRadius: 30,
//   },
//   clientName: {
//     fontWeight: 'bold',
//     fontSize: 18,
//     marginBottom: 4,
//   },
//   actionButtons: {
//     flexDirection: 'row',
//     justifyContent: 'space-around',
//     gap: 10,
//   },
//   acceptButton: {
//     backgroundColor: 'green',
//     padding: 10,
//     borderRadius: 8,
//   },
//   negotiateButton: {
//     backgroundColor: 'orange',
//     padding: 10,
//     borderRadius: 8,
//   },
//   declineButton: {
//     backgroundColor: 'crimson',
//     padding: 10,
//     borderRadius: 8,
//   },
//   placeholderText: {
//     textAlign: 'center',
//     color: '#888',
//     marginTop: 20,
//   },
// });
