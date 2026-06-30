import fs from 'fs';
import path from 'path';

const test = async () => {
  try {
    // 1. Login
    const loginRes = await fetch('http://localhost:5001/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'user1@example.com', password: 'password123' })
    });
    const loginData = await loginRes.json();
    if (!loginRes.ok) throw new Error(loginData.message || 'Login failed');
    const token = loginData.token;
    console.log('Login successful');

    // 2. Create a dummy PDF
    const dummyPdf = Buffer.from('%PDF-1.4\n1 0 obj\n<< /Title (Dummy) >>\nendobj\n%%EOF');
    
    // 3. Upload via FormData
    const formData = new FormData();
    formData.append('document', new Blob([dummyPdf], { type: 'application/pdf' }), 'dummy.pdf');

    const uploadRes = await fetch('http://localhost:5001/api/upload', {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${token}` 
      },
      body: formData
    });
    
    const uploadData = await uploadRes.json();
    if (!uploadRes.ok) throw new Error(uploadData.message || 'Upload failed');
    console.log('Upload successful:', uploadData.filename);

  } catch (error) {
    console.error('Error:', error.message);
  }
};

test();
