import pool from '../utils/db.js';

export const getTasks = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM public.tasks WHERE user_id = $1 ORDER BY created_at DESC', [req.user.id]);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getTaskById = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM public.tasks WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
    if (result.rows.length > 0) {
      res.json(result.rows[0]);
    } else {
      res.status(404).json({ message: 'Task not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createTask = async (req, res) => {
  const { title, description, deadline, estimatedTime, difficulty, category, tags } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO public.tasks 
       (user_id, title, description, deadline, estimated_time, difficulty, category, tags) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [req.user.id, title, description, deadline, estimatedTime, difficulty, category, tags]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateTaskProgress = async (req, res) => {
  const { status, checklist } = req.body;

  try {
    const taskRes = await pool.query('SELECT * FROM public.tasks WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
    
    if (taskRes.rows.length > 0) {
      const task = taskRes.rows[0];
      const newStatus = status || task.status;
      
      let newKit = task.task_kit;
      if (checklist) {
        newKit.checklist = checklist;
      }

      const updated = await pool.query(
        'UPDATE public.tasks SET status = $1, task_kit = $2 WHERE id = $3 RETURNING *',
        [newStatus, newKit, req.params.id]
      );
      
      res.json(updated.rows[0]);
    } else {
      res.status(404).json({ message: 'Task not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
