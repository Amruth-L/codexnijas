import pkg from 'pg';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pkg;

const pool = new Pool({
  connectionString: process.env.SUPABASE_URL,
  ssl: { rejectUnauthorized: false }
});

const runSeed = async () => {
  try {
    console.log('Connecting to Supabase...');
    
    // Create Tables
    await pool.query(`
      CREATE TABLE IF NOT EXISTS public.users (
        id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
        name text NOT NULL,
        email text UNIQUE NOT NULL,
        password text NOT NULL,
        life_score integer DEFAULT 80,
        created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
      );

      CREATE TABLE IF NOT EXISTS public.tasks (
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
        ai_analysis jsonb DEFAULT '{}'::jsonb,
        task_kit jsonb DEFAULT '{}'::jsonb,
        created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
      );
    `);
    
    console.log('Tables created or already exist.');

    // Clear existing data for fresh seed
    await pool.query('DELETE FROM public.tasks');
    await pool.query('DELETE FROM public.users');

    const salt = await bcrypt.genSalt(10);
    const defaultPassword = await bcrypt.hash('password123', salt);

    console.log('Inserting 10 dummy users...');
    
    const users = [];
    for (let i = 1; i <= 10; i++) {
      const res = await pool.query(
        'INSERT INTO public.users (name, email, password, life_score) VALUES ($1, $2, $3, $4) RETURNING id',
        [`Test User ${i}`, `user${i}@example.com`, defaultPassword, Math.floor(Math.random() * 40) + 60]
      );
      users.push(res.rows[0].id);
    }

    console.log('Inserting dummy tasks...');
    
    const taskPromises = users.map(async (userId, index) => {
      // Create a task for each user
      const aiAnalysis = {
        priority: 'High',
        riskPercentage: 85,
        riskLevel: 'High Risk',
        riskReason: 'Approaching deadline.',
        suggestedFirstStep: 'Review the setup guide.'
      };
      
      const taskKit = {
        resources: [
          { type: 'PDF', title: 'Guide.pdf', url: 'https://example.com/guide' },
          { type: 'GitHub', title: 'Repo', url: 'https://github.com' }
        ],
        checklist: [
          { title: 'Step 1: Setup', completed: false },
          { title: 'Step 2: Code', completed: false }
        ],
        executionTimeline: [
          { stepNumber: 1, title: 'Setup', duration: '30 Min' }
        ]
      };

      await pool.query(
        `INSERT INTO public.tasks (
          user_id, title, description, deadline, estimated_time, difficulty, category, status, ai_analysis, task_kit
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [
          userId, 
          `Sample Task for User ${index + 1}`, 
          'This is an auto-generated task for testing purposes.',
          new Date(Date.now() + 86400000), // Tomorrow
          '2 hours',
          'Medium',
          'Work',
          'pending',
          aiAnalysis,
          taskKit
        ]
      );
    });

    await Promise.all(taskPromises);
    
    console.log('Seed completed successfully!');
    process.exit(0);

  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

runSeed();
