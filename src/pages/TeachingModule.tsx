import { motion } from "framer-motion";
import {
  GraduationCap,
  Play,
  BookOpen,
  Sparkles,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import PageTransition from "@/components/PageTransition";
import { useEffect } from "react";

const lessons = [
  {
    id: 1,
    title: "Introduction to Machine Learning",
    description: "Learn the fundamentals of ML and its applications",
    duration: "45 min",
    progress: 80,
  },
  {
    id: 2,
    title: "Neural Networks Basics",
    description: "Understanding neurons, layers, and activation functions",
    duration: "60 min",
    progress: 45,
  },
  {
    id: 3,
    title: "Deep Learning Architectures",
    description: "Explore CNNs, RNNs, and Transformers",
    duration: "75 min",
    progress: 0,
  },
];

const TeachingModule = () => {

  // 🔴 AUTO REDIRECT ON PAGE LOAD
  useEffect(() => {
    window.location.href =
      "https://collect-control-served-smallest.trycloudflare.com/";
  }, []);

  return (
    <PageTransition>
      <div className="p-6 lg:p-8 max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-xl gradient-primary">
              <GraduationCap className="w-6 h-6 text-primary-foreground" />
            </div>
            <h1 className="font-display text-3xl lg:text-4xl font-bold text-foreground">
              Teaching Module
            </h1>
          </div>
          <p className="text-muted-foreground text-lg">
            Redirecting you to the learning platform...
          </p>
        </motion.div>

        {/* Optional fallback UI (barely visible) */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {lessons.map((lesson) => (
            <Card key={lesson.id}>
              <CardHeader>
                <CardTitle>{lesson.title}</CardTitle>
                <CardDescription>{lesson.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button disabled>Redirecting...</Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </PageTransition>
  );
};

export default TeachingModule;
