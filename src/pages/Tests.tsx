import { motion } from "framer-motion";
import { ClipboardCheck, Play, Trophy, Clock } from "lucide-react";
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

const tests = [
  { id: 1, title: "ML Fundamentals Quiz", questions: 20, duration: "30 min", bestScore: 85 },
  { id: 2, title: "Neural Networks Test", questions: 15, duration: "25 min", bestScore: null },
];

const Tests = () => {

  // 🔴 AUTO REDIRECT WHEN PAGE LOADS
  useEffect(() => {
    window.location.href =
      "https://subaru-casting-fellow-trip.trycloudflare.com/";
  }, []);

  return (
    <PageTransition>
      <div className="p-6 lg:p-8 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-xl gradient-primary">
              <ClipboardCheck className="w-6 h-6 text-primary-foreground" />
            </div>
            <h1 className="font-display text-3xl lg:text-4xl font-bold text-foreground">
              Tests
            </h1>
          </div>
          <p className="text-muted-foreground text-lg">
            Redirecting you to the test platform...
          </p>
        </motion.div>

        {/* Optional fallback UI (user will barely see this) */}
        <div className="grid gap-4 md:grid-cols-2">
          {tests.map((test) => (
            <Card key={test.id}>
              <CardHeader>
                <CardTitle>{test.title}</CardTitle>
                <CardDescription>
                  {test.questions} questions · {test.duration}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button disabled>
                  Redirecting...
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </PageTransition>
  );
};

export default Tests;
