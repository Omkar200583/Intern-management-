<<<<<<< HEAD
import Team from '../models/Team.js';
import Intern from '../models/Intern.js';
import Project from '../models/Project.js';

// सर्व टीम्स मिळवा
export const getTeams = async (req, res) => {
  try {
    const { search, status } = req.query;
    const filter = {};

    if (search) {
      filter.name = { $regex: search, $options: 'i' };
    }
    if (status) {
      filter.status = status;
    }

    const teams = await Team.find(filter).sort({ createdAt: -1 }).lean();

    // प्रत्येक टीमसाठी इंटर्न आणि प्रोजेक्ट काउंट
    const teamsWithCounts = await Promise.all(teams.map(async (team) => {
      const internCount = await Intern.countDocuments({ team: team._id, status: 'active' });
      const projectCount = await Project.countDocuments({ team: team._id });
      return { ...team, internCount, projectCount };
    }));

    res.json({ success: true, data: teamsWithCounts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// एका टीमचे डिटेल्स
export const getTeamById = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id).lean();
    if (!team) {
      return res.status(404).json({ success: false, message: 'टीम सापडली नाही' });
    }

    const interns = await Intern.find({ team: team._id }).populate('team').lean();
    const projects = await Project.find({ team: team._id }).lean();
    const activeInterns = interns.filter(i => i.status === 'active').length;

    const completedTasks = await DailyUpdate.countDocuments({
      team: team._id, status: 'completed'
    });
    const pendingTasks = await DailyUpdate.countDocuments({
      team: team._id, status: { $in: ['pending', 'in-progress'] }
    });

    res.json({
      success: true,
      data: {
        ...team,
        interns,
        projects,
        activeInterns,
        completedTasks,
        pendingTasks,
        totalInterns: interns.length
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DailyUpdate import करतोय
import DailyUpdate from '../models/DailyUpdate.js';

// नवीन टीम तयार करा
export const createTeam = async (req, res) => {
  try {
    const { name, description, teamLead, color, icon, status } = req.body;

    const existing = await Team.findOne({ name });
    if (existing) {
      return res.status(400).json({ success: false, message: 'हे टीम नाव आधीच अस्तित्वात आहे' });
    }

    const team = await Team.create({ name, description, teamLead, color, icon, status });
    res.status(201).json({ success: true, data: team });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// टीम अपडेट करा
export const updateTeam = async (req, res) => {
  try {
    const { name, description, teamLead, color, icon, status } = req.body;

    if (name) {
      const existing = await Team.findOne({ name, _id: { $ne: req.params.id } });
      if (existing) {
        return res.status(400).json({ success: false, message: 'हे टीम नाव आधीच अस्तित्वात आहे' });
      }
    }

    const team = await Team.findByIdAndUpdate(
      req.params.id,
      { name, description, teamLead, color, icon, status },
      { new: true, runValidators: true }
    );

    if (!team) {
      return res.status(404).json({ success: false, message: 'टीम सापडली नाही' });
    }

    res.json({ success: true, data: team });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// टीम हटवा
export const deleteTeam = async (req, res) => {
  try {
    const team = await Team.findByIdAndDelete(req.params.id);
    if (!team) {
      return res.status(404).json({ success: false, message: 'टीम सापडली नाही' });
    }

    // टीमच्या इंटर्न्सची टीम null करा
    await Intern.updateMany({ team: req.params.id }, { $unset: { team: 1 } });
    // टीमचे प्रोजेक्ट्स हटवा
    await Project.deleteMany({ team: req.params.id });
    // टीमचे अपडेट्स हटवा
    await DailyUpdate.deleteMany({ team: req.params.id });

    res.json({ success: true, message: 'टीम यशस्वीरित्या हटवली' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
=======
import Team from '../models/Team.js';
import Intern from '../models/Intern.js';
import Project from '../models/Project.js';

// सर्व टीम्स मिळवा
export const getTeams = async (req, res) => {
  try {
    const { search, status } = req.query;
    const filter = {};

    if (search) {
      filter.name = { $regex: search, $options: 'i' };
    }
    if (status) {
      filter.status = status;
    }

    const teams = await Team.find(filter).sort({ createdAt: -1 }).lean();

    // प्रत्येक टीमसाठी इंटर्न आणि प्रोजेक्ट काउंट
    const teamsWithCounts = await Promise.all(teams.map(async (team) => {
      const internCount = await Intern.countDocuments({ team: team._id, status: 'active' });
      const projectCount = await Project.countDocuments({ team: team._id });
      return { ...team, internCount, projectCount };
    }));

    res.json({ success: true, data: teamsWithCounts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// एका टीमचे डिटेल्स
export const getTeamById = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id).lean();
    if (!team) {
      return res.status(404).json({ success: false, message: 'टीम सापडली नाही' });
    }

    const interns = await Intern.find({ team: team._id }).populate('team').lean();
    const projects = await Project.find({ team: team._id }).lean();
    const activeInterns = interns.filter(i => i.status === 'active').length;

    const completedTasks = await DailyUpdate.countDocuments({
      team: team._id, status: 'completed'
    });
    const pendingTasks = await DailyUpdate.countDocuments({
      team: team._id, status: { $in: ['pending', 'in-progress'] }
    });

    res.json({
      success: true,
      data: {
        ...team,
        interns,
        projects,
        activeInterns,
        completedTasks,
        pendingTasks,
        totalInterns: interns.length
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DailyUpdate import करतोय
import DailyUpdate from '../models/DailyUpdate.js';

// नवीन टीम तयार करा
export const createTeam = async (req, res) => {
  try {
    const { name, description, teamLead, color, icon, status } = req.body;

    const existing = await Team.findOne({ name });
    if (existing) {
      return res.status(400).json({ success: false, message: 'हे टीम नाव आधीच अस्तित्वात आहे' });
    }

    const team = await Team.create({ name, description, teamLead, color, icon, status });
    res.status(201).json({ success: true, data: team });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// टीम अपडेट करा
export const updateTeam = async (req, res) => {
  try {
    const { name, description, teamLead, color, icon, status } = req.body;

    if (name) {
      const existing = await Team.findOne({ name, _id: { $ne: req.params.id } });
      if (existing) {
        return res.status(400).json({ success: false, message: 'हे टीम नाव आधीच अस्तित्वात आहे' });
      }
    }

    const team = await Team.findByIdAndUpdate(
      req.params.id,
      { name, description, teamLead, color, icon, status },
      { new: true, runValidators: true }
    );

    if (!team) {
      return res.status(404).json({ success: false, message: 'टीम सापडली नाही' });
    }

    res.json({ success: true, data: team });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// टीम हटवा
export const deleteTeam = async (req, res) => {
  try {
    const team = await Team.findByIdAndDelete(req.params.id);
    if (!team) {
      return res.status(404).json({ success: false, message: 'टीम सापडली नाही' });
    }

    // टीमच्या इंटर्न्सची टीम null करा
    await Intern.updateMany({ team: req.params.id }, { $unset: { team: 1 } });
    // टीमचे प्रोजेक्ट्स हटवा
    await Project.deleteMany({ team: req.params.id });
    // टीमचे अपडेट्स हटवा
    await DailyUpdate.deleteMany({ team: req.params.id });

    res.json({ success: true, message: 'टीम यशस्वीरित्या हटवली' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
};