const Task = require('../models/Task');

// POST /api/tasks
const createTask = async (req, res, next) => {
  try {
    const { title, description, dueDate, status } = req.body;
    const task = await Task.create({
      userId: req.user.id,
      title,
      description: description || '',
      dueDate: new Date(dueDate),
      status: status || 'pending',
    });

    res.status(201).json({
      status: 'success',
      message: 'Task created.',
      data: { task },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/tasks
const getAllTasks = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = { userId: req.user.id };
    if (status && ['pending', 'completed'].includes(status)) {
      filter.status = status;
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [tasks, total] = await Promise.all([
      Task.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Task.countDocuments(filter),
    ]);

    res.json({
      status: 'success',
      data: {
        tasks,
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(total / Number(limit)),
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/tasks/:id
const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ status: 'error', message: 'Task not found.' });
    }

    if (task.userId !== req.user.id) {
      return res.status(403).json({ status: 'error', message: 'Access forbidden. This task belongs to another user.' });
    }

    res.json({ status: 'success', data: { task } });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/tasks/:id
const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ status: 'error', message: 'Task not found.' });
    }

    if (task.userId !== req.user.id) {
      return res.status(403).json({ status: 'error', message: 'Access forbidden. This task belongs to another user.' });
    }

    const allowedFields = ['title', 'description', 'dueDate', 'status'];
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        task[field] = field === 'dueDate' ? new Date(req.body[field]) : req.body[field];
      }
    });

    await task.save();

    res.json({ status: 'success', message: 'Task updated.', data: { task } });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/tasks/:id
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ status: 'error', message: 'Task not found.' });
    }

    if (task.userId !== req.user.id) {
      return res.status(403).json({ status: 'error', message: 'Access forbidden. This task belongs to another user.' });
    }

    await task.deleteOne();

    res.json({ status: 'success', message: 'Task deleted.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { createTask, getAllTasks, getTaskById, updateTask, deleteTask };
