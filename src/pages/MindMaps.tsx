import { useState, useRef } from "react";
import { motion } from "framer-motion";
import {
  Brain,
  Plus,
  Loader2,
  Sparkles,
  Save,
  Download,
  FileImage,
  FileText,
  Trash2,
  Clock,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import PageTransition from "@/components/PageTransition";
import MindMapViewer from "@/components/MindMapViewer";
import { useMindMaps, MindMapData, SavedMindMap } from "@/hooks/useMindMaps";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

const GENERATE_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-mindmap`;

const MindMaps = () => {
  const [topic, setTopic] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [mindMapData, setMindMapData] = useState<MindMapData | null>(null);
  const [currentTopic, setCurrentTopic] = useState("");
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [saveTitle, setSaveTitle] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [selectedMap, setSelectedMap] = useState<SavedMindMap | null>(null);
  const mindMapRef = useRef<HTMLDivElement>(null);
  const selectedMapRef = useRef<HTMLDivElement>(null);

  const { toast } = useToast();
  const { user } = useAuth();
  const { savedMaps, isLoading, saveMindMap, deleteMindMap } = useMindMaps();

  const handleGenerate = async () => {
    if (!topic.trim()) {
      toast({
        title: "Please enter a topic",
        description: "Enter a subject you want to create a mind map for.",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    try {
      const response = await fetch(GENERATE_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ topic: topic.trim() }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to generate mind map");
      }

      const data = await response.json();
      setMindMapData(data.mindMap);
      setCurrentTopic(topic.trim());
      setTopic("");
      toast({
        title: "Mind map generated!",
        description: "Your visual concept map is ready.",
      });
    } catch (error) {
      console.error("Generation error:", error);
      toast({
        title: "Generation failed",
        description:
          error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDismissGenerated = () => {
    setMindMapData(null);
    setCurrentTopic("");
  };

  const handleSave = async () => {
    if (!saveTitle.trim() || !mindMapData) return;

    setIsSaving(true);
    await saveMindMap(saveTitle.trim(), currentTopic, mindMapData);
    setIsSaving(false);
    setShowSaveDialog(false);
    setSaveTitle("");
    setMindMapData(null);
    setCurrentTopic("");
  };

  const exportAsImage = async (ref: React.RefObject<HTMLDivElement>, name: string) => {
    if (!ref.current) return;

    setIsExporting(true);
    try {
      const canvas = await html2canvas(ref.current, {
        backgroundColor: "#ffffff",
        scale: 2,
      });

      const link = document.createElement("a");
      link.download = `mindmap-${name.replace(/\s+/g, "-")}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();

      toast({ title: "Image exported successfully!" });
    } catch (error) {
      console.error("Export error:", error);
      toast({
        title: "Export failed",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const exportAsPDF = async (ref: React.RefObject<HTMLDivElement>, name: string) => {
    if (!ref.current) return;

    setIsExporting(true);
    try {
      const canvas = await html2canvas(ref.current, {
        backgroundColor: "#ffffff",
        scale: 2,
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: canvas.width > canvas.height ? "landscape" : "portrait",
        unit: "px",
        format: [canvas.width, canvas.height],
      });

      pdf.addImage(imgData, "PNG", 0, 0, canvas.width, canvas.height);
      pdf.save(`mindmap-${name.replace(/\s+/g, "-")}.pdf`);

      toast({ title: "PDF exported successfully!" });
    } catch (error) {
      console.error("Export error:", error);
      toast({
        title: "Export failed",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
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
              <Brain className="w-6 h-6 text-primary-foreground" />
            </div>
            <h1 className="font-display text-3xl lg:text-4xl font-bold text-foreground">
              Mind Maps
            </h1>
          </div>
          <p className="text-muted-foreground text-lg">
            Visualize concepts and create connections with AI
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
                  placeholder="Enter a topic (e.g., Photosynthesis, Machine Learning, World History)"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && !isGenerating && handleGenerate()}
                  disabled={isGenerating}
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
                      <Sparkles className="w-4 h-4 mr-2" />
                      Generate
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Generated Mind Map Card (inline) */}
        {mindMapData && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-8"
          >
            <Card className="border-primary/30 shadow-lg">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg gradient-primary">
                      <Brain className="w-4 h-4 text-primary-foreground" />
                    </div>
                    <div>
                      <CardTitle className="font-display text-xl">{currentTopic}</CardTitle>
                      <p className="text-sm text-muted-foreground">Just generated</p>
                    </div>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {user && (
                      <Button
                        size="sm"
                        onClick={() => {
                          setSaveTitle(currentTopic);
                          setShowSaveDialog(true);
                        }}
                        className="gradient-primary text-primary-foreground"
                      >
                        <Save className="w-4 h-4 mr-1" />
                        Save
                      </Button>
                    )}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button size="sm" variant="outline" disabled={isExporting}>
                          {isExporting ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Download className="w-4 h-4 mr-1" />
                          )}
                          Export
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem onClick={() => exportAsImage(mindMapRef, currentTopic)}>
                          <FileImage className="w-4 h-4 mr-2" />
                          Export as PNG
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => exportAsPDF(mindMapRef, currentTopic)}>
                          <FileText className="w-4 h-4 mr-2" />
                          Export as PDF
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                    <Button size="sm" variant="ghost" onClick={handleDismissGenerated}>
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6 overflow-x-auto">
                <MindMapViewer ref={mindMapRef} data={mindMapData} />
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Saved Mind Maps */}
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : user && savedMaps.length > 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="font-display text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Your Saved Mind Maps
            </h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {savedMaps.map((map, index) => (
                <motion.div
                  key={map.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + index * 0.05 }}
                >
                  <Card
                    className="hover:shadow-soft transition-shadow cursor-pointer group"
                    onClick={() => setSelectedMap(map)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-display font-semibold text-foreground truncate">
                            {map.title}
                          </h3>
                          <p className="text-sm text-muted-foreground truncate">
                            {map.topic}
                          </p>
                          <p className="text-xs text-muted-foreground mt-2">
                            {new Date(map.updated_at).toLocaleDateString()}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteMindMap(map.id);
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        ) : !mindMapData && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="text-center py-12">
              <CardContent>
                <Brain className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="font-display text-xl font-semibold mb-2">No mind maps yet</h3>
                <p className="text-muted-foreground">
                  Enter a topic above to generate your first AI-powered mind map
                </p>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Save Dialog */}
        <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Save Mind Map</DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <Input
                placeholder="Enter a title for your mind map"
                value={saveTitle}
                onChange={(e) => setSaveTitle(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSave()}
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowSaveDialog(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={isSaving || !saveTitle.trim()}
                className="gap-2"
              >
                {isSaving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                Save
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* View Saved Map Dialog */}
        <Dialog open={!!selectedMap} onOpenChange={() => setSelectedMap(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
            <DialogHeader>
              <DialogTitle className="font-display text-2xl">{selectedMap?.title}</DialogTitle>
              <p className="text-sm text-muted-foreground">
                Topic: {selectedMap?.topic} • {selectedMap && new Date(selectedMap.updated_at).toLocaleDateString()}
              </p>
            </DialogHeader>
            <div className="flex justify-end gap-2 mb-4">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button size="sm" variant="outline" disabled={isExporting}>
                    {isExporting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Download className="w-4 h-4 mr-1" />
                    )}
                    Export
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => selectedMap && exportAsImage(selectedMapRef, selectedMap.title)}>
                    <FileImage className="w-4 h-4 mr-2" />
                    Export as PNG
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => selectedMap && exportAsPDF(selectedMapRef, selectedMap.title)}>
                    <FileText className="w-4 h-4 mr-2" />
                    Export as PDF
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <div className="overflow-x-auto">
              {selectedMap && <MindMapViewer ref={selectedMapRef} data={selectedMap.data} />}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </PageTransition>
  );
};

export default MindMaps;
