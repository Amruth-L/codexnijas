import jwt from 'jsonwebtoken';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'supersecretjwtkey_for_hackathon', {
    expiresIn: '30d',
  });
};

export default generateToken;
