<<<<<<< HEAD
import Project from '../models/Project.js';
import Team from '../models/Team.js';
import Intern from '../models/Intern.js';

// सर्व प्रोजेक्ट्स
export const getProjects = async (req, res) => {
  try {
    const { search, status, team, priority, page = 1, limit = 20 } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { client: { $regex: search, $options: 'i' } }
      ];
    }
    if (status) filter.status = status;
    if (team) filter.team = team;
    if (priority) filter.priority = priority;

    const total = await Project.countDocuments(filter);
    const projects = await Project.find(filter)
      .populate('team', 'name color icon')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .lean();

    // प्रत्येक प्रोजेक्टसाठी असाइन्ड इंटर्न्स
    const projectsWithInterns = await Promise.all(projects.map(async (project) => {
      const interns = await Intern.find({ currentProject: project._id })
        .select('fullName photo status')
        .lean();
      return { ...project, assignedInterns: interns };
    }));

    res.json({
      success: true,
      data: projectsWithInterns,
      pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// एक प्रोजेक्ट
export const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('team', 'name color icon description')
      .lean();

    if (!project) {
      return res.status(404).json({ success: false, message: 'प्रोजेक्ट सापडला नाही' });
    }

    const interns = await Intern.find({ currentProject: project._id })
      .populate('team', 'name color')
      .lean();

    res.json({ success: true, data: { ...project, assignedInterns: interns } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// नवीन प्रोजेक्ट
export const createProject = async (req, res) => {
  try {
    const { name, client, description, team, deadline, priority, status, progress, repoLink } = req.body;

    const teamExists = await Team.findById(team);
    if (!teamExists) {
      return res.status(400).json({ success: false, message: 'टीम सापडली नाही' });
    }

    const projectData = {
      name, client, description, team,
      deadline: deadline ? new Date(deadline) : undefined,
      priority, status, progress: progress || 0,
      repoLink: repoLink || ''
    };

    if (req.file) {
      projectData.repoFile = `/uploads/${req.file.filename}`;
      projectData.repoFileName = req.file.originalname;
    }

    const project = await Project.create(projectData);
    const populated = await Project.findById(project._id).populate('team', 'name color icon').lean();
    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateProject = async (req, res) => {
  try {
    const { name, client, description, team, deadline, priority, status, progress, repoLink } = req.body;

    const updateData = { name, client, description, team, priority, status, progress, repoLink };
    if (deadline) updateData.deadline = new Date(deadline);

    if (req.file) {
      updateData.repoFile = `/uploads/${req.file.filename}`;
      updateData.repoFileName = req.file.originalname;
    }

    const project = await Project.findByIdAndUpdate(req.params.id, updateData, {
      new: true, runValidators: true
    }).populate('team', 'name color icon').lean();

    if (!project) {
      return res.status(404).json({ success: false, message: 'प्रोजेक्ट सापडला नाही' });
    }

    res.json({ success: true, data: project });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// प्रोजेक्ट हटवा
export const deleteProject = async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'प्रोजेक्ट सापडला नाही' });
    }

    await Intern.updateMany({ currentProject: req.params.id }, { $unset: { currentProject: 1 } });
    res.json({ success: true, message: 'प्रोजेक्ट यशस्वीरित्या हटवला' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
=======
import Project from '../models/Project.js';
import Team from '../models/Team.js';
import Intern from '../models/Intern.js';

// सर्व प्रोजेक्ट्स
export const getProjects = async (req, res) => {
  try {
    const { search, status, team, priority, page = 1, limit = 20 } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { client: { $regex: search, $options: 'i' } }
      ];
    }
    if (status) filter.status = status;
    if (team) filter.team = team;
    if (priority) filter.priority = priority;

    const total = await Project.countDocuments(filter);
    const projects = await Project.find(filter)
      .populate('team', 'name color icon')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .lean();

    // प्रत्येक प्रोजेक्टसाठी असाइन्ड इंटर्न्स
    const projectsWithInterns = await Promise.all(projects.map(async (project) => {
      const interns = await Intern.find({ currentProject: project._id })
        .select('fullName photo status')
        .lean();
      return { ...project, assignedInterns: interns };
    }));

    res.json({
      success: true,
      data: projectsWithInterns,
      pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// एक प्रोजेक्ट
export const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('team', 'name color icon description')
      .lean();

    if (!project) {
      return res.status(404).json({ success: false, message: 'प्रोजेक्ट सापडला नाही' });
    }

    const interns = await Intern.find({ currentProject: project._id })
      .populate('team', 'name color')
      .lean();

    res.json({ success: true, data: { ...project, assignedInterns: interns } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// नवीन प्रोजेक्ट
export const createProject = async (req, res) => {
  try {
    const { name, client, description, team, deadline, priority, status, progress, repoLink } = req.body;

    const teamExists = await Team.findById(team);
    if (!teamExists) {
      return res.status(400).json({ success: false, message: 'टीम सापडली नाही' });
    }

    const projectData = {
      name, client, description, team,
      deadline: deadline ? new Date(deadline) : undefined,
      priority, status, progress: progress || 0,
      repoLink: repoLink || ''
    };

    if (req.file) {
      projectData.repoFile = `/uploads/${req.file.filename}`;
      projectData.repoFileName = req.file.originalname;
    }

    const project = await Project.create(projectData);
    const populated = await Project.findById(project._id).populate('team', 'name color icon').lean();
    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateProject = async (req, res) => {
  try {
    const { name, client, description, team, deadline, priority, status, progress, repoLink } = req.body;

    const updateData = { name, client, description, team, priority, status, progress, repoLink };
    if (deadline) updateData.deadline = new Date(deadline);

    if (req.file) {
      updateData.repoFile = `/uploads/${req.file.filename}`;
      updateData.repoFileName = req.file.originalname;
    }

    const project = await Project.findByIdAndUpdate(req.params.id, updateData, {
      new: true, runValidators: true
    }).populate('team', 'name color icon').lean();

    if (!project) {
      return res.status(404).json({ success: false, message: 'प्रोजेक्ट सापडला नाही' });
    }

    res.json({ success: true, data: project });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// प्रोजेक्ट हटवा
export const deleteProject = async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'प्रोजेक्ट सापडला नाही' });
    }

    await Intern.updateMany({ currentProject: req.params.id }, { $unset: { currentProject: 1 } });
    res.json({ success: true, message: 'प्रोजेक्ट यशस्वीरित्या हटवला' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
};