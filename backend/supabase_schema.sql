-- Execute this in the Supabase SQL Editor to set up your tables

-- Users Table
CREATE TABLE public.users (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  email text UNIQUE NOT NULL,
  password text NOT NULL,
  life_score integer DEFAULT 80,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tasks Table
CREATE TABLE public.tasks (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text,
  deadline timestamp with time zone,
  estimated_time text,
  difficulty text,
  category text,
  priority text DEFAULT 'None',
  status text DEFAULT 'pending',
  tags text[],
  
  -- AI Metadata stored as JSONB for flexibility
  ai_analysis jsonb DEFAULT '{}'::jsonb,
  task_kit jsonb DEFAULT '{}'::jsonb,
  
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create some indexes for faster querying
CREATE INDEX idx_tasks_user_id ON public.tasks(user_id);
