<<<<<<< HEAD
import Intern from '../models/Intern.js';
import Team from '../models/Team.js';
import DailyUpdate from '../models/DailyUpdate.js';

// सर्व इंटर्न्स मिळवा
export const getInterns = async (req, res) => {
  try {
    const { search, status, team, page = 1, limit = 20, sort = '-createdAt' } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { college: { $regex: search, $options: 'i' } }
      ];
    }
    if (status) filter.status = status;
    if (team) filter.team = team;

    const total = await Intern.countDocuments(filter);
    const interns = await Intern.find(filter)
      .populate('team', 'name color icon')
      .populate('currentProject', 'name status')
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .lean();

    res.json({
      success: true,
      data: interns,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// टीमनुसार इंटर्न्स
export const getInternsByTeam = async (req, res) => {
  try {
    const interns = await Intern.find({ team: req.params.teamId })
      .populate('team', 'name color icon')
      .populate('currentProject', 'name status')
      .sort('-createdAt')
      .lean();
    res.json({ success: true, data: interns });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// एका इंटर्नचे डिटेल्स
// एका इंटर्नचे डिटेल्स
export const getInternById = async (req, res) => {
  try {
    const intern = await Intern.findById(req.params.id)
      .populate('team', 'name color icon description')
      .populate('currentProject', 'name description status progress')
      .lean();

    if (!intern) {
      return res.status(404).json({ success: false, message: 'इंटर्न सापडला नाही' });
    }

    // डेली अपडेट्स
    const updates = await DailyUpdate.find({ intern: intern._id })
      .populate('project', 'name')
      .sort('-date')
      .lean();

    // स्टॅटिस्टिक्स
    const completedTasks = updates.filter(u => u.status === 'completed').length;
    const pendingTasks = updates.filter(u => u.status !== 'completed').length;
    const totalHours = updates.reduce((sum, u) => sum + (u.hoursWorked || 0), 0);

    // शेवटच्या 7 दिवसांचे अपडेट्स
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weeklyUpdates = updates.filter(u => new Date(u.date) >= weekAgo);
    const weeklyHours = weeklyUpdates.reduce((sum, u) => sum + (u.hoursWorked || 0), 0);

    // ✅ FIX: सही structure बनाओ
    res.json({
      success: true,
      data: {
        intern,  // ✅ यह spread न करके पूरा object भेजो
        updates,
        stats: {
          completedTasks,
          pendingTasks,
          totalHours,
          weeklyHours,
          totalUpdates: updates.length,
          weeklyUpdates: weeklyUpdates.length
        }
      }
    });
  } catch (error) {
    console.error('Error fetching intern:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// नवीन इंटर्न तयार करा
export const createIntern = async (req, res) => {
  try {
    const {
      fullName, email, phone, college, joiningDate, endDate,
      team, designation, skills, currentProject, currentModule,
      currentTask, status, notes
    } = req.body;

    // ईमेल चेक
    const existingEmail = await Intern.findOne({ email });
    if (existingEmail) {
      return res.status(400).json({ success: false, message: 'हा ईमेल आधीच नोंदवलेला आहे' });
    }

    // टीम अस्तित्वात आहे का
    const teamExists = await Team.findById(team);
    if (!teamExists) {
      return res.status(400).json({ success: false, message: 'टीम सापडली नाही' });
    }

    const photo = req.file ? `/uploads/${req.file.filename}` : '';

    const intern = await Intern.create({
      fullName, email, phone, college,
      joiningDate: joiningDate ? new Date(joiningDate) : Date.now(),
      endDate: endDate ? new Date(endDate) : undefined,
      team, designation,
      skills: skills ? (Array.isArray(skills) ? skills : skills.split(',').map(s => s.trim())) : [],
      currentProject: currentProject || null,
      currentModule, currentTask, status, notes, photo
    });

    const populated = await Intern.findById(intern._id)
      .populate('team', 'name color icon')
      .populate('currentProject', 'name status')
      .lean();

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// इंटर्न अपडेट करा
export const updateIntern = async (req, res) => {
  try {
    const {
      fullName, email, phone, college, joiningDate, endDate,
      team, designation, skills, currentProject, currentModule,
      currentTask, status, notes, performanceScore, attendance
    } = req.body;

    if (email) {
      const existingEmail = await Intern.findOne({ email, _id: { $ne: req.params.id } });
      if (existingEmail) {
        return res.status(400).json({ success: false, message: 'हा ईमेल आधीच नोंदवलेला आहे' });
      }
    }

    const updateData = {
      fullName, email, phone, college,
      joiningDate: joiningDate ? new Date(joiningDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      team, designation, currentModule, currentTask, status, notes
    };

    if (skills) {
      updateData.skills = Array.isArray(skills) ? skills : skills.split(',').map(s => s.trim());
    }
    if (currentProject !== undefined) updateData.currentProject = currentProject || null;
    if (performanceScore !== undefined) updateData.performanceScore = performanceScore;
    if (attendance !== undefined) updateData.attendance = attendance;

    if (req.file) {
      updateData.photo = `/uploads/${req.file.filename}`;
    }

    const intern = await Intern.findByIdAndUpdate(req.params.id, updateData, {
      new: true, runValidators: true
    }).populate('team', 'name color icon')
      .populate('currentProject', 'name status')
      .lean();

    if (!intern) {
      return res.status(404).json({ success: false, message: 'इंटर्न सापडला नाही' });
    }

    res.json({ success: true, data: intern });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// इंटर्न हटवा
export const deleteIntern = async (req, res) => {
  try {
    const intern = await Intern.findByIdAndDelete(req.params.id);
    if (!intern) {
      return res.status(404).json({ success: false, message: 'इंटर्न सापडला नाही' });
    }

    await DailyUpdate.deleteMany({ intern: req.params.id });
    res.json({ success: true, message: 'इंटर्न यशस्वीरित्या हटवला' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
=======
import Intern from '../models/Intern.js';
import Team from '../models/Team.js';
import DailyUpdate from '../models/DailyUpdate.js';

// सर्व इंटर्न्स मिळवा
export const getInterns = async (req, res) => {
  try {
    const { search, status, team, page = 1, limit = 20, sort = '-createdAt' } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { college: { $regex: search, $options: 'i' } }
      ];
    }
    if (status) filter.status = status;
    if (team) filter.team = team;

    const total = await Intern.countDocuments(filter);
    const interns = await Intern.find(filter)
      .populate('team', 'name color icon')
      .populate('currentProject', 'name status')
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .lean();

    res.json({
      success: true,
      data: interns,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// टीमनुसार इंटर्न्स
export const getInternsByTeam = async (req, res) => {
  try {
    const interns = await Intern.find({ team: req.params.teamId })
      .populate('team', 'name color icon')
      .populate('currentProject', 'name status')
      .sort('-createdAt')
      .lean();
    res.json({ success: true, data: interns });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// एका इंटर्नचे डिटेल्स
// एका इंटर्नचे डिटेल्स
export const getInternById = async (req, res) => {
  try {
    const intern = await Intern.findById(req.params.id)
      .populate('team', 'name color icon description')
      .populate('currentProject', 'name description status progress')
      .lean();

    if (!intern) {
      return res.status(404).json({ success: false, message: 'इंटर्न सापडला नाही' });
    }

    // डेली अपडेट्स
    const updates = await DailyUpdate.find({ intern: intern._id })
      .populate('project', 'name')
      .sort('-date')
      .lean();

    // स्टॅटिस्टिक्स
    const completedTasks = updates.filter(u => u.status === 'completed').length;
    const pendingTasks = updates.filter(u => u.status !== 'completed').length;
    const totalHours = updates.reduce((sum, u) => sum + (u.hoursWorked || 0), 0);

    // शेवटच्या 7 दिवसांचे अपडेट्स
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weeklyUpdates = updates.filter(u => new Date(u.date) >= weekAgo);
    const weeklyHours = weeklyUpdates.reduce((sum, u) => sum + (u.hoursWorked || 0), 0);

    // ✅ FIX: सही structure बनाओ
    res.json({
      success: true,
      data: {
        intern,  // ✅ यह spread न करके पूरा object भेजो
        updates,
        stats: {
          completedTasks,
          pendingTasks,
          totalHours,
          weeklyHours,
          totalUpdates: updates.length,
          weeklyUpdates: weeklyUpdates.length
        }
      }
    });
  } catch (error) {
    console.error('Error fetching intern:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// नवीन इंटर्न तयार करा
export const createIntern = async (req, res) => {
  try {
    const {
      fullName, email, phone, college, joiningDate, endDate,
      team, designation, skills, currentProject, currentModule,
      currentTask, status, notes
    } = req.body;

    // ईमेल चेक
    const existingEmail = await Intern.findOne({ email });
    if (existingEmail) {
      return res.status(400).json({ success: false, message: 'हा ईमेल आधीच नोंदवलेला आहे' });
    }

    // टीम अस्तित्वात आहे का
    const teamExists = await Team.findById(team);
    if (!teamExists) {
      return res.status(400).json({ success: false, message: 'टीम सापडली नाही' });
    }

    const photo = req.file ? `/uploads/${req.file.filename}` : '';

    const intern = await Intern.create({
      fullName, email, phone, college,
      joiningDate: joiningDate ? new Date(joiningDate) : Date.now(),
      endDate: endDate ? new Date(endDate) : undefined,
      team, designation,
      skills: skills ? (Array.isArray(skills) ? skills : skills.split(',').map(s => s.trim())) : [],
      currentProject: currentProject || null,
      currentModule, currentTask, status, notes, photo
    });

    const populated = await Intern.findById(intern._id)
      .populate('team', 'name color icon')
      .populate('currentProject', 'name status')
      .lean();

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// इंटर्न अपडेट करा
export const updateIntern = async (req, res) => {
  try {
    const {
      fullName, email, phone, college, joiningDate, endDate,
      team, designation, skills, currentProject, currentModule,
      currentTask, status, notes, performanceScore, attendance
    } = req.body;

    if (email) {
      const existingEmail = await Intern.findOne({ email, _id: { $ne: req.params.id } });
      if (existingEmail) {
        return res.status(400).json({ success: false, message: 'हा ईमेल आधीच नोंदवलेला आहे' });
      }
    }

    const updateData = {
      fullName, email, phone, college,
      joiningDate: joiningDate ? new Date(joiningDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      team, designation, currentModule, currentTask, status, notes
    };

    if (skills) {
      updateData.skills = Array.isArray(skills) ? skills : skills.split(',').map(s => s.trim());
    }
    if (currentProject !== undefined) updateData.currentProject = currentProject || null;
    if (performanceScore !== undefined) updateData.performanceScore = performanceScore;
    if (attendance !== undefined) updateData.attendance = attendance;

    if (req.file) {
      updateData.photo = `/uploads/${req.file.filename}`;
    }

    const intern = await Intern.findByIdAndUpdate(req.params.id, updateData, {
      new: true, runValidators: true
    }).populate('team', 'name color icon')
      .populate('currentProject', 'name status')
      .lean();

    if (!intern) {
      return res.status(404).json({ success: false, message: 'इंटर्न सापडला नाही' });
    }

    res.json({ success: true, data: intern });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// इंटर्न हटवा
export const deleteIntern = async (req, res) => {
  try {
    const intern = await Intern.findByIdAndDelete(req.params.id);
    if (!intern) {
      return res.status(404).json({ success: false, message: 'इंटर्न सापडला नाही' });
    }

    await DailyUpdate.deleteMany({ intern: req.params.id });
    res.json({ success: true, message: 'इंटर्न यशस्वीरित्या हटवला' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
};