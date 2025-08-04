import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// 1️⃣ Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  dbName: 'employeeDB'
})
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch((err) => console.error('❌ MongoDB connection error:', err.message));

// 2️⃣ Define the Employee schema
const employeeSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  department: String,
});

const Employee = mongoose.model('Employee', employeeSchema);

// 3️⃣ CRUD Routes

// GET all employees
app.get('/api/employees', async (req, res) => {
  const employees = await Employee.find();
  res.json(employees);
});

// GET employee by ID
app.get('/api/employees/:id', async (req, res) => {
  const employee = await Employee.findById(req.params.id);
  if (!employee) return res.status(404).json({ message: 'Employee not found' });
  res.json(employee);
});

// POST new employee
app.post('/api/employees', async (req, res) => {
  const { name, email, department } = req.body;
  if (!name || !email || !department) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  try {
    const newEmployee = new Employee({ name, email, department });
    await newEmployee.save();
    res.status(201).json({ message: 'Employee added', employee: newEmployee });
  } catch (error) {
    res.status(500).json({ message: 'Error adding employee', error: error.message });
  }
});

// PUT update employee
app.put('/api/employees/:id', async (req, res) => {
  const { name, email, department } = req.body;

  try {
    const updated = await Employee.findByIdAndUpdate(
      req.params.id,
      { name, email, department },
      { new: true }
    );

    if (!updated) return res.status(404).json({ message: 'Employee not found' });
    res.json({ message: 'Employee updated', employee: updated });
  } catch (error) {
    res.status(500).json({ message: 'Error updating employee', error: error.message });
  }
});

// DELETE employee
app.delete('/api/employees/:id', async (req, res) => {
  try {
    const deleted = await Employee.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Employee not found' });
    res.json({ message: 'Employee deleted', employee: deleted });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting employee', error: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
