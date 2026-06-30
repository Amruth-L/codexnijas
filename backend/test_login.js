import pool from './src/utils/db.js';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
dotenv.config();

const testLogin = async () => {
  const email = 'user1@example.com';
  const password = 'password123';

  console.log('Testing login for:', email);
  try {
    const result = await pool.query('SELECT * FROM public.users WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      console.log('User not found!');
      process.exit(1);
    }
    const user = result.rows[0];
    console.log('User found:', user.email, 'Password hash:', user.password);

    const isMatch = await bcrypt.compare(password, user.password);
    console.log('Password match:', isMatch);
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};
testLogin();
