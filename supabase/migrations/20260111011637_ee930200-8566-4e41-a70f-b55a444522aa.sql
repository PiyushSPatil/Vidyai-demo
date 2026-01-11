-- Create short_notes table
CREATE TABLE public.short_notes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  topic TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.short_notes ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own short notes"
ON public.short_notes FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own short notes"
ON public.short_notes FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own short notes"
ON public.short_notes FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own short notes"
ON public.short_notes FOR DELETE
USING (auth.uid() = user_id);

-- Add trigger for updated_at
CREATE TRIGGER update_short_notes_updated_at
BEFORE UPDATE ON public.short_notes
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();