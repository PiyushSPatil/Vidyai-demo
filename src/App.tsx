import { useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { AuthProvider } from "@/contexts/AuthContext";
import SplashScreen from "@/components/SplashScreen";
import MainLayout from "@/layouts/MainLayout";
import MindMaps from "./pages/MindMaps";
import ShortNotes from "./pages/ShortNotes";
import TeachingModule from "./pages/TeachingModule";
import Tests from "./pages/Tests";
import ReviewAnalysis from "./pages/ReviewAnalysis";
import Profile from "./pages/Profile";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import ChatbotButton from "./components/ChatbotButton";

const queryClient = new QueryClient();

const App = () => {
  const [showSplash, setShowSplash] = useState(true);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />

          {/* Splash Screen */}
          <AnimatePresence mode="wait">
            {showSplash && (
              <SplashScreen onComplete={() => setShowSplash(false)} />
            )}
          </AnimatePresence>

          <BrowserRouter>
            <Routes>
              <Route element={<MainLayout />}>

                {/* ✅ DEFAULT LANDING PAGE */}
                <Route path="/" element={<MindMaps />} />

                {/* Optional alias */}
                <Route path="/mind-maps" element={<MindMaps />} />

                {/* Modules */}
                <Route path="/short-notes" element={<ShortNotes />} />
                <Route path="/teaching" element={<TeachingModule />} />
                <Route path="/tests" element={<Tests />} />
                <Route path="/review" element={<ReviewAnalysis />} />
                <Route path="/profile" element={<Profile />} />

              </Route>

              {/* Auth & Errors */}
              <Route path="/login" element={<Login />} />
              <Route path="*" element={<NotFound />} />
            </Routes>

            <ChatbotButton />
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;
