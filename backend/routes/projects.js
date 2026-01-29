const express = require('express');
const Project = require('../models/Project');
const Task = require('../models/Task');
const Resource = require('../models/Resource');
const { authenticate, authorize } = require('../middleware/auth');
const { calculateCriticalPath } = require('../services/scheduling');
const { io } = require('../server');

const router = express.Router();

// Get all projects
router.get('/', authenticate, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 50,
      status,
      type,
      manager,
      search,
      sortBy = 'createdAt',
      order = 'desc'
    } = req.query;
    
    const query = { deletedAt: null };
    
    // Filter by status
    if (status) {
      query.status = status;
    }
    
    // Filter by type
    if (type) {
      query.type = type;
    }
    
    // Filter by manager
    if (manager) {
      query.projectManager = manager;
    }
    
    // Search
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { projectNumber: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Role-based filtering
    if (req.user.role === 'project_manager') {
      query.projectManager = req.user.id;
    } else if (req.user.role === 'contractor') {
      query.contractors = req.user.id;
    }
    
    const projects = await Project.find(query)
      .populate('projectManager', 'firstName lastName')
      .populate('client', 'name email')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ [sortBy]: order === 'desc' ? -1 : 1 })
      .exec();
    
    const count = await Project.countDocuments(query);
    
    res.json({
      success: true,
      data: projects,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count
    });
  } catch (error) {
    console.error('Error fetching projects:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching projects'
    });
  }
});

// Get single project
router.get('/:id', authenticate, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('projectManager', 'firstName lastName email phone')
      .populate('client', 'name email phone address')
      .populate('contractors', 'name email phone')
      .exec();
    
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }
    
    // Get project tasks
    const tasks = await Task.find({ project: project._id })
      .populate('assignedTo', 'firstName lastName')
      .sort({ startDate: 1 });
    
    // Calculate project metrics
    const metrics = await calculateProjectMetrics(project._id);
    
    res.json({
      success: true,
      data: {
        ...project.toObject(),
        tasks,
        metrics
      }
    });
  } catch (error) {
    console.error('Error fetching project:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching project'
    });
  }
});

// Create project
router.post('/', authenticate, authorize(['admin', 'project_manager']), async (req, res) => {
  try {
    const {
      name,
      description,
      type,
      client,
      location,
      startDate,
      endDate,
      budget,
      projectManager,
      contractors
    } = req.body;
    
    // Generate project number
    const projectNumber = await generateProjectNumber();
    
    const project = await Project.create({
      projectNumber,
      name,
      description,
      type,
      client,
      location,
      startDate,
      endDate,
      budget,
      projectManager: projectManager || req.user.id,
      contractors: contractors || [],
      status: 'planning',
      createdBy: req.user.id,
      timeline: [{
        status: 'planning',
        timestamp: new Date(),
        description: 'Project created',
        updatedBy: req.user.id
      }]
    });
    
    await project.populate('projectManager', 'firstName lastName');
    await project.populate('client', 'name email');
    
    // Send notifications
    await sendProjectNotifications(project, 'created');
    
    // Emit real-time update
    io.to('projects-team').emit('project:created', project);
    
    res.status(201).json({
      success: true,
      data: project,
      message: 'Project created successfully'
    });
  } catch (error) {
    console.error('Error creating project:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating project'
    });
  }
});

// Update project
router.put('/:id', authenticate, authorize(['admin', 'project_manager']), async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }
    
    const {
      name,
      description,
      status,
      startDate,
      endDate,
      budget,
      actualCost
    } = req.body;
    
    // Update fields
    if (name) project.name = name;
    if (description) project.description = description;
    if (startDate) project.startDate = startDate;
    if (endDate) project.endDate = endDate;
    if (budget) project.budget = budget;
    if (actualCost) project.actualCost = actualCost;
    
    if (status && status !== project.status) {
      project.status = status;
      
      // Add timeline entry
      project.timeline.push({
        status,
        timestamp: new Date(),
        description: `Status updated to ${status}`,
        updatedBy: req.user.id
      });
      
      // Send notification
      await sendProjectNotifications(project, 'status_update');
    }
    
    project.updatedBy = req.user.id;
    await project.save();
    
    // Emit real-time update
    io.to(`project:${project._id}`).emit('project:updated', project);
    
    res.json({
      success: true,
      data: project,
      message: 'Project updated successfully'
    });
  } catch (error) {
    console.error('Error updating project:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating project'
    });
  }
});

// Get project schedule (Gantt data)
router.get('/:id/schedule', authenticate, async (req, res) => {
  try {
    const tasks = await Task.find({ project: req.params.id })
      .populate('assignedTo', 'firstName lastName')
      .sort({ startDate: 1 });
    
    // Format for Gantt chart
    const ganttData = tasks.map(task => ({
      id: task._id,
      text: task.name,
      start_date: task.startDate,
      duration: task.duration,
      progress: task.progress / 100,
      parent: task.parentTask || 0,
      dependencies: task.dependencies || [],
      assignedTo: task.assignedTo
    }));
    
    // Calculate critical path
    const criticalPath = calculateCriticalPath(ganttData);
    
    res.json({
      success: true,
      data: {
        tasks: ganttData,
        criticalPath
      }
    });
  } catch (error) {
    console.error('Error fetching schedule:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching schedule'
    });
  }
});

// Add task to project
router.post('/:id/tasks', authenticate, async (req, res) => {
  try {
    const {
      name,
      description,
      startDate,
      duration,
      assignedTo,
      dependencies,
      parentTask
    } = req.body;
    
    const task = await Task.create({
      project: req.params.id,
      name,
      description,
      startDate,
      duration,
      assignedTo,
      dependencies: dependencies || [],
      parentTask,
      status: 'not_started',
      progress: 0,
      createdBy: req.user.id
    });
    
    await task.populate('assignedTo', 'firstName lastName');
    
    // Update project
    await Project.findByIdAndUpdate(req.params.id, {
      $inc: { totalTasks: 1 }
    });
    
    res.status(201).json({
      success: true,
      data: task,
      message: 'Task added successfully'
    });
  } catch (error) {
    console.error('Error adding task:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding task'
    });
  }
});

// Update task progress
router.put('/:projectId/tasks/:taskId/progress', authenticate, async (req, res) => {
  try {
    const { progress, notes } = req.body;
    
    const task = await Task.findById(req.params.taskId);
    
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }
    
    const oldProgress = task.progress;
    task.progress = progress;
    
    // Update status based on progress
    if (progress === 0) {
      task.status = 'not_started';
    } else if (progress === 100) {
      task.status = 'completed';
      task.completedAt = new Date();
    } else {
      task.status = 'in_progress';
    }
    
    // Add progress update
    task.progressUpdates.push({
      progress,
      notes,
      updatedBy: req.user.id,
      timestamp: new Date()
    });
    
    await task.save();
    
    // Update project progress
    await updateProjectProgress(req.params.projectId);
    
    // Emit real-time update
    io.to(`project:${req.params.projectId}`).emit('task:progress', {
      taskId: task._id,
      progress,
      oldProgress
    });
    
    res.json({
      success: true,
      data: task,
      message: 'Task progress updated'
    });
  } catch (error) {
    console.error('Error updating task progress:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating task progress'
    });
  }
});

// Get project budget
router.get('/:id/budget', authenticate, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }
    
    // Get all costs
    const costs = {
      labor: project.costs.labor || 0,
      materials: project.costs.materials || 0,
      equipment: project.costs.equipment || 0,
      subcontractors: project.costs.subcontractors || 0,
      other: project.costs.other || 0
    };
    
    const totalCost = Object.values(costs).reduce((sum, cost) => sum + cost, 0);
    const variance = project.budget - totalCost;
    const variancePercent = (variance / project.budget) * 100;
    
    res.json({
      success: true,
      data: {
        budget: project.budget,
        costs,
        totalCost,
        variance,
        variancePercent,
        status: variance >= 0 ? 'under_budget' : 'over_budget'
      }
    });
  } catch (error) {
    console.error('Error fetching budget:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching budget'
    });
  }
});

// Add cost to project
router.post('/:id/costs', authenticate, async (req, res) => {
  try {
    const { category, amount, description, date } = req.body;
    
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }
    
    // Add cost
    project.costs[category] = (project.costs[category] || 0) + amount;
    project.actualCost = (project.actualCost || 0) + amount;
    
    // Add cost entry
    project.costEntries.push({
      category,
      amount,
      description,
      date: date || new Date(),
      addedBy: req.user.id
    });
    
    await project.save();
    
    res.json({
      success: true,
      data: project,
      message: 'Cost added successfully'
    });
  } catch (error) {
    console.error('Error adding cost:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding cost'
    });
  }
});

// Get project analytics
router.get('/:id/analytics', authenticate, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    const tasks = await Task.find({ project: req.params.id });
    
    // Calculate metrics
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    const inProgressTasks = tasks.filter(t => t.status === 'in_progress').length;
    const notStartedTasks = tasks.filter(t => t.status === 'not_started').length;
    
    const overallProgress = totalTasks > 0 
      ? tasks.reduce((sum, t) => sum + t.progress, 0) / totalTasks 
      : 0;
    
    // Schedule performance
    const today = new Date();
    const projectDuration = (project.endDate - project.startDate) / (1000 * 60 * 60 * 24);
    const daysElapsed = (today - project.startDate) / (1000 * 60 * 60 * 24);
    const scheduleProgress = (daysElapsed / projectDuration) * 100;
    const scheduleVariance = overallProgress - scheduleProgress;
    
    // Cost performance
    const budgetSpent = (project.actualCost / project.budget) * 100;
    const costVariance = project.budget - project.actualCost;
    
    res.json({
      success: true,
      data: {
        tasks: {
          total: totalTasks,
          completed: completedTasks,
          inProgress: inProgressTasks,
          notStarted: notStartedTasks
        },
        progress: {
          overall: overallProgress,
          schedule: scheduleProgress,
          variance: scheduleVariance
        },
        cost: {
          budget: project.budget,
          spent: project.actualCost,
          remaining: costVariance,
          percentSpent: budgetSpent
        },
        performance: {
          schedulePerformanceIndex: overallProgress / scheduleProgress,
          costPerformanceIndex: overallProgress / budgetSpent
        }
      }
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching analytics'
    });
  }
});

// Helper functions
async function generateProjectNumber() {
  const year = new Date().getFullYear();
  const count = await Project.countDocuments();
  const sequence = String(count + 1).padStart(4, '0');
  return `PRJ${year}${sequence}`;
}

async function calculateProjectMetrics(projectId) {
  const tasks = await Task.find({ project: projectId });
  
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  const overallProgress = totalTasks > 0 
    ? tasks.reduce((sum, t) => sum + t.progress, 0) / totalTasks 
    : 0;
  
  return {
    totalTasks,
    completedTasks,
    overallProgress: Math.round(overallProgress)
  };
}

async function updateProjectProgress(projectId) {
  const tasks = await Task.find({ project: projectId });
  const totalProgress = tasks.reduce((sum, t) => sum + t.progress, 0);
  const overallProgress = tasks.length > 0 ? totalProgress / tasks.length : 0;
  
  await Project.findByIdAndUpdate(projectId, {
    overallProgress: Math.round(overallProgress)
  });
}

async function sendProjectNotifications(project, type) {
  const { sendEmail } = require('../utils/email');
  
  // Send email to project manager
  await sendEmail({
    to: project.projectManager.email,
    subject: `Project ${type}: ${project.name}`,
    template: `project-${type}`,
    data: { project }
  });
}

module.exports = router;