import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import type { Json } from "@/integrations/supabase/types";
interface MindMapNode {
  id: string;
  label: string;
  children?: MindMapNode[];
}

export interface MindMapData {
  central: string;
  branches: MindMapNode[];
}

export interface SavedMindMap {
  id: string;
  title: string;
  topic: string;
  data: MindMapData;
  created_at: string;
  updated_at: string;
}

export function useMindMaps() {
  const [savedMaps, setSavedMaps] = useState<SavedMindMap[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchMindMaps = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("mind_maps")
        .select("*")
        .order("updated_at", { ascending: false });

      if (error) throw error;
      
      const mappedData: SavedMindMap[] = (data || []).map((row) => ({
        id: row.id,
        title: row.title,
        topic: row.topic,
        data: row.data as unknown as MindMapData,
        created_at: row.created_at,
        updated_at: row.updated_at,
      }));
      
      setSavedMaps(mappedData);
    } catch (error) {
      console.error("Error fetching mind maps:", error);
      toast({
        title: "Failed to load mind maps",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const saveMindMap = async (title: string, topic: string, mapData: MindMapData) => {
    if (!user) {
      toast({
        title: "Please sign in",
        description: "You need to be signed in to save mind maps.",
        variant: "destructive",
      });
      return null;
    }

    try {
      const insertData = {
        user_id: user.id,
        title,
        topic,
        data: mapData as unknown as Json,
      };
      
      const { data: saved, error } = await supabase
        .from("mind_maps")
        .insert([insertData])
        .select()
        .single();

      if (error) throw error;
      
      toast({
        title: "Mind map saved!",
        description: "You can access it anytime from your saved maps.",
      });
      
      await fetchMindMaps();
      
      return {
        id: saved.id,
        title: saved.title,
        topic: saved.topic,
        data: saved.data as unknown as MindMapData,
        created_at: saved.created_at,
        updated_at: saved.updated_at,
      } as SavedMindMap;
    } catch (error) {
      console.error("Error saving mind map:", error);
      toast({
        title: "Failed to save",
        description: "Please try again.",
        variant: "destructive",
      });
      return null;
    }
  };

  const deleteMindMap = async (id: string) => {
    try {
      const { error } = await supabase
        .from("mind_maps")
        .delete()
        .eq("id", id);

      if (error) throw error;
      
      toast({
        title: "Mind map deleted",
      });
      
      await fetchMindMaps();
    } catch (error) {
      console.error("Error deleting mind map:", error);
      toast({
        title: "Failed to delete",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    if (user) {
      fetchMindMaps();
    } else {
      setSavedMaps([]);
    }
  }, [user]);

  return {
    savedMaps,
    isLoading,
    saveMindMap,
    deleteMindMap,
    refetch: fetchMindMaps,
  };
}
