import fs from 'fs';

const test = async () => {
  try {
    // 1. Login
    const loginRes = await fetch('http://localhost:5001/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'user1@example.com', password: 'password123' })
    });
    const loginData = await loginRes.json();
    const token = loginData.token;

    // Fetch tasks to get a valid ID
    const tasksRes = await fetch('http://localhost:5001/api/tasks', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const tasks = await tasksRes.json();
    if (tasks.length === 0) throw new Error('No tasks found');
    const taskId = tasks[0].id;

    // 2. Chat with AI
    const chatRes = await fetch('http://localhost:5001/api/ai/chat', {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        taskId: taskId,
        message: 'How do I do this python task?',
        history: [{ role: 'user', parts: [{ text: 'Hello' }] }, { role: 'model', parts: [{ text: 'Hi' }] }]
      })
    });
    
    const chatData = await chatRes.json();
    console.log('Chat Status:', chatRes.status);
    console.log('Chat Response:', chatData);

  } catch (error) {
    console.error('Error:', error.message);
  }
};

test();
