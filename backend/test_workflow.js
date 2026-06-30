

const test = async () => {
  try {
    const loginRes = await fetch('http://localhost:5001/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'user1@example.com', password: 'password123' })
    });
    const loginData = await loginRes.json();
    if (!loginRes.ok) throw new Error(loginData.message || 'Login failed');
    const token = loginData.token;
    console.log('Login successful');

    const taskRes = await fetch('http://localhost:5001/api/tasks', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
      },
      body: JSON.stringify({
        title: 'Test AI Task',
        description: 'Need to build a react frontend by tomorrow.',
        deadline: '2026-07-01',
        estimatedTime: '4 hours',
        difficulty: 'Medium',
        category: 'General'
      })
    });
    const taskData = await taskRes.json();
    if (!taskRes.ok) throw new Error(taskData.message || 'Task creation failed');
    console.log('Task created:', taskData.id);

    const aiRes = await fetch('http://localhost:5001/api/ai/analyze-task', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
      },
      body: JSON.stringify({
        taskId: taskData.id,
        documentText: 'Build a fully responsive task manager.'
      })
    });
    const aiData = await aiRes.json();
    if (!aiRes.ok) throw new Error(aiData.message || 'AI Analysis failed');
    console.log('AI Analysis complete:', aiData);

  } catch (error) {
    console.error('Error:', error.message);
  }
};

test();
