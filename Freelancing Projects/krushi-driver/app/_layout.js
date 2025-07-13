import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false, // Header hide
      }}
    />
  );
}

// import { Stack } from "expo-router";

// export default function RootLayout() {
//   return (
//     <Stack
//       screenOptions={{
//         headerShown: false, // संपूर्ण app-level header बंद
//       }}
//     />
//   );
// }
