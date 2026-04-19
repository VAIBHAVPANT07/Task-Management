const express = require('express');
const router = express.Router();
const {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');
const { authenticate } = require('../middleware/auth');
const { validateCreateTask, validateUpdateTask } = require('../validators');

router.use(authenticate);

router.post('/', validateCreateTask, createTask);
router.get('/', getAllTasks);
router.get('/:id', getTaskById);
router.patch('/:id', validateUpdateTask, updateTask);
router.delete('/:id', deleteTask);

module.exports = router;
