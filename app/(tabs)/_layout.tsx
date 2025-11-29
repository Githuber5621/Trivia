import { Stack } from "expo-router";
import React from "react";
import { ThemeProvider } from "../_context/ThemeContext";

export default function RootLayout() {
  return (
    <ThemeProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: "slide_from_right",
          gestureEnabled: true,
        }}
      />
    </ThemeProvider>
  );
}
