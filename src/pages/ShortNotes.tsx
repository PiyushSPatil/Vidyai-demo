import { useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, Plus, FileText, Trash2, Loader2, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import PageTransition from "@/components/PageTransition";
import { useShortNotes, ShortNote } from "@/hooks/useShortNotes";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";
import ReactMarkdown from "react-markdown";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const ShortNotes = () => {
  const [topic, setTopic] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedNote, setGeneratedNote] = useState<{ title: string; topic: string; content: string } | null>(null);
  const [selectedNote, setSelectedNote] = useState<ShortNote | null>(null);
  const { notes, loading, saveNote, deleteNote } = useShortNotes();
  const { user } = useAuth();
  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!topic.trim()) {
      toast({
        title: "Topic required",
        description: "Please enter a topic for your notes",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-short-notes`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({ topic }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate notes");
      }

      setGeneratedNote({
        title: data.title,
        topic: data.topic,
        content: data.content,
      });
      setTopic("");
      toast({
        title: "Notes generated!",
        description: "Your short notes are ready",
      });
    } catch (error) {
      console.error("Error generating notes:", error);
      toast({
        title: "Generation failed",
        description: error instanceof Error ? error.message : "Please try again",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!generatedNote) return;
    const saved = await saveNote(generatedNote);
    if (saved) {
      setGeneratedNote(null);
    }
  };

  const handleDismissGenerated = () => {
    setGeneratedNote(null);
  };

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
              <BookOpen className="w-6 h-6 text-primary-foreground" />
            </div>
            <h1 className="font-display text-3xl lg:text-4xl font-bold text-foreground">
              Short Notes
            </h1>
          </div>
          <p className="text-muted-foreground text-lg">
            AI-generated summaries of your learning
          </p>
        </motion.div>

        {/* Generate Input */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="mb-8"
        >
          <Card>
            <CardContent className="p-4">
              <div className="flex gap-3">
                <Input
                  placeholder="Enter a topic (e.g., Machine Learning Basics, Python Functions)"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && !isGenerating && handleGenerate()}
                  className="flex-1"
                />
                <Button
                  onClick={handleGenerate}
                  disabled={isGenerating || !topic.trim()}
                  className="gradient-primary text-primary-foreground"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 mr-2" />
                      Generate
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Generated Note Card (inline) */}
        {generatedNote && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-8"
          >
            <Card className="border-primary/30 shadow-lg">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg gradient-primary">
                      <FileText className="w-4 h-4 text-primary-foreground" />
                    </div>
                    <div>
                      <CardTitle className="font-display text-xl">{generatedNote.title}</CardTitle>
                      <p className="text-sm text-muted-foreground">Topic: {generatedNote.topic}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {user && (
                      <Button size="sm" onClick={handleSave} className="gradient-primary text-primary-foreground">
                        <Save className="w-4 h-4 mr-1" />
                        Save
                      </Button>
                    )}
                    <Button size="sm" variant="ghost" onClick={handleDismissGenerated}>
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="prose prose-sm dark:prose-invert max-w-none max-h-96 overflow-y-auto">
                  <ReactMarkdown>{generatedNote.content}</ReactMarkdown>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Saved Notes Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : notes.length === 0 && !generatedNote ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="text-center py-12">
              <CardContent>
                <BookOpen className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="font-display text-xl font-semibold mb-2">No notes yet</h3>
                <p className="text-muted-foreground">
                  Enter a topic above to generate your first AI-powered short notes
                </p>
              </CardContent>
            </Card>
          </motion.div>
        ) : notes.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="font-display text-xl font-semibold mb-4">Your Saved Notes</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {notes.map((note, index) => (
                <motion.div
                  key={note.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + index * 0.05 }}
                >
                  <Card 
                    className="cursor-pointer hover:shadow-soft transition-all duration-300 hover:border-primary/20 group"
                    onClick={() => setSelectedNote(note)}
                  >
                    <CardHeader className="pb-2">
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-accent">
                          <FileText className="w-4 h-4 text-accent-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <CardTitle className="font-display text-lg truncate">{note.title}</CardTitle>
                          <p className="text-sm text-muted-foreground">
                            {formatDistanceToNow(new Date(note.created_at), { addSuffix: true })}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteNote(note.id);
                          }}
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground text-sm line-clamp-2">
                        {note.content.replace(/[#*`]/g, '').substring(0, 150)}...
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* View Note Dialog */}
        <Dialog open={!!selectedNote} onOpenChange={() => setSelectedNote(null)}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="font-display text-2xl">{selectedNote?.title}</DialogTitle>
              <p className="text-sm text-muted-foreground">
                Topic: {selectedNote?.topic} • {selectedNote && formatDistanceToNow(new Date(selectedNote.created_at), { addSuffix: true })}
              </p>
            </DialogHeader>
            <div className="prose prose-sm dark:prose-invert max-w-none mt-4">
              <ReactMarkdown>{selectedNote?.content || ''}</ReactMarkdown>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </PageTransition>
  );
};

export default ShortNotes;
