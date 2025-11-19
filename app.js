require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const bodyParser = require('body-parser');
const Task = require('./models/Task');

const app = express();
mongoose.connect('mongodb+srv://apeksha:aaabbbccc@cluster0.bzh7ycr.mongodb.net/todoDB?retryWrites=true&w=majority&appName=Cluster0')
  .then(() => console.log("✅ Connected to MongoDB Atlas"))
  .catch(err => console.error("❌ MongoDB connection error:", err));


app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(session({ secret: 'todo_secret', resave: false, saveUninitialized: true }));

app.use((req, res, next) => {
  if (!req.session.user) req.session.user = { name: 'Guest' };
  next();
});

// Home Page
app.get('/', async (req, res) => {
  const tasks = await Task.find();
  res.render('index', { tasks });
});

// Add Page
app.get('/add', (req, res) => {
  res.render('add');
});

app.post('/add', async (req, res) => {
  const { title, dueDate } = req.body;
  await Task.create({ title, dueDate });
  res.redirect('/');
});

// Edit Page
app.get('/edit/:id', async (req, res) => {
  const task = await Task.findById(req.params.id);
  res.render('view', { task });
});

app.post('/edit/:id', async (req, res) => {
  const { title, dueDate } = req.body;
  await Task.findByIdAndUpdate(req.params.id, { title, dueDate });
  res.redirect('/');
});

// Complete Task
app.post('/complete/:id', async (req, res) => {
  await Task.findByIdAndUpdate(req.params.id, { completed: true });
  res.redirect('/');
});

// Delete Task
app.post('/delete/:id', async (req, res) => {
  await Task.findByIdAndDelete(req.params.id);
  res.redirect('/');
});

app.listen(3000, () => console.log('Server running on http://localhost:3000'));