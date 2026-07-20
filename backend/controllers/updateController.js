<<<<<<< HEAD
import DailyUpdate from '../models/Update.js';
import Intern from '../models/Intern.js';

// सर्व अपडेट्स
export const getUpdates = async (req, res) => {
  try {
    const { intern, team, project, status, dateFrom, dateTo, page = 1, limit = 30 } = req.query;
    const filter = {};

    if (intern) filter.intern = intern;
    if (team) filter.team = team;
    if (project) filter.project = project;
    if (status) filter.status = status;
    if (dateFrom || dateTo) {
      filter.date = {};
      if (dateFrom) filter.date.$gte = new Date(dateFrom);
      if (dateTo) filter.date.$lte = new Date(dateTo);
    }

    const total = await DailyUpdate.countDocuments(filter);
    const updates = await DailyUpdate.find(filter)
      .populate('intern', 'fullName photo')
      .populate('team', 'name color')
      .populate('project', 'name')
      .sort('-date')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .lean();

    res.json({
      success: true,
      data: updates,
      pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// इंटर्ननुसार अपडेट्स
export const getUpdatesByIntern = async (req, res) => {
  try {
    const updates = await DailyUpdate.find({ intern: req.params.internId })
      .populate('project', 'name')
      .populate('team', 'name color')
      .sort('-date')
      .lean();

    res.json({ success: true, data: updates });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// नवीन अपडेट
// नवीन अपडेट
export const createUpdate = async (req, res) => {
  try {
    console.log("Request Body:", req.body);

    const {
      date,
      intern,
      team,
      project,
      description,
      hoursWorked,
      status,
      priority,
    } = req.body;

    console.log("Intern ID:", intern);

    const internExists = await Intern.findById(intern);

    console.log("Intern Exists:", internExists);

    if (!internExists) {
      return res.status(400).json({
        success: false,
        message: "Intern not found",
      });
    }

    const update = await DailyUpdate.create({
      date: date ? new Date(date) : new Date(),
      intern,
      team,
      project: project || null,
      description,
      hoursWorked: Number(hoursWorked) || 0,
      status: status || "in-progress",
      priority: priority || "medium",
    });

    // Recalculate total hours
    const allUpdates = await DailyUpdate.find({ intern });

    const totalHours = allUpdates.reduce(
      (sum, item) => sum + (item.hoursWorked || 0),
      0
    );

    await Intern.findByIdAndUpdate(intern, {
      totalHoursWorked: totalHours,
    });

    const populated = await DailyUpdate.findById(update._id)
      .populate("intern", "fullName photo")
      .populate("team", "name color")
      .populate("project", "name");

    return res.status(201).json({
      success: true,
      data: populated,
    });

  } catch (error) {
    console.error("Create Update Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// अपडेट एडिट
export const updateUpdate = async (req, res) => {
  try {
    const { date, team, project, module: mod, task, description, hoursWorked, status, priority, remarks } = req.body;

    const updateData = { team, project, module: mod, task, description, status, priority, remarks };
    if (date) updateData.date = new Date(date);
    if (hoursWorked !== undefined) updateData.hoursWorked = hoursWorked;

    const update = await DailyUpdate.findByIdAndUpdate(req.params.id, updateData, {
      new: true, runValidators: true
    }).populate('intern', 'fullName photo')
      .populate('team', 'name color')
      .populate('project', 'name')
      .lean();

    if (!update) {
      return res.status(404).json({ success: false, message: 'अपडेट सापडला नाही' });
    }

    // इंटर्नचे totalHoursWorked रिकॅल्क्युलेट
    const allUpdates = await DailyUpdate.find({ intern: update.intern });
    const totalHours = allUpdates.reduce((sum, u) => sum + (u.hoursWorked || 0), 0);
    await Intern.findByIdAndUpdate(update.intern, { totalHoursWorked: totalHours });

    res.json({ success: true, data: update });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// अपडेट हटवा
export const deleteUpdate = async (req, res) => {
  try {
    const update = await DailyUpdate.findByIdAndDelete(req.params.id);
    if (!update) {
      return res.status(404).json({ success: false, message: 'अपडेट सापडला नाही' });
    }

    // इंटर्नचे totalHoursWorked रिकॅल्क्युलेट
    const allUpdates = await DailyUpdate.find({ intern: update.intern });
    const totalHours = allUpdates.reduce((sum, u) => sum + (u.hoursWorked || 0), 0);
    await Intern.findByIdAndUpdate(update.intern, { totalHoursWorked: totalHours });

    res.json({ success: true, message: 'अपडेट हटवला' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
=======
import DailyUpdate from '../models/Update.js';
import Intern from '../models/Intern.js';

// सर्व अपडेट्स
export const getUpdates = async (req, res) => {
  try {
    const { intern, team, project, status, dateFrom, dateTo, page = 1, limit = 30 } = req.query;
    const filter = {};

    if (intern) filter.intern = intern;
    if (team) filter.team = team;
    if (project) filter.project = project;
    if (status) filter.status = status;
    if (dateFrom || dateTo) {
      filter.date = {};
      if (dateFrom) filter.date.$gte = new Date(dateFrom);
      if (dateTo) filter.date.$lte = new Date(dateTo);
    }

    const total = await DailyUpdate.countDocuments(filter);
    const updates = await DailyUpdate.find(filter)
      .populate('intern', 'fullName photo')
      .populate('team', 'name color')
      .populate('project', 'name')
      .sort('-date')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .lean();

    res.json({
      success: true,
      data: updates,
      pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// इंटर्ननुसार अपडेट्स
export const getUpdatesByIntern = async (req, res) => {
  try {
    const updates = await DailyUpdate.find({ intern: req.params.internId })
      .populate('project', 'name')
      .populate('team', 'name color')
      .sort('-date')
      .lean();

    res.json({ success: true, data: updates });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// नवीन अपडेट
// नवीन अपडेट
export const createUpdate = async (req, res) => {
  try {
    console.log("Request Body:", req.body);

    const {
      date,
      intern,
      team,
      project,
      description,
      hoursWorked,
      status,
      priority,
    } = req.body;

    console.log("Intern ID:", intern);

    const internExists = await Intern.findById(intern);

    console.log("Intern Exists:", internExists);

    if (!internExists) {
      return res.status(400).json({
        success: false,
        message: "Intern not found",
      });
    }

    const update = await DailyUpdate.create({
      date: date ? new Date(date) : new Date(),
      intern,
      team,
      project: project || null,
      description,
      hoursWorked: Number(hoursWorked) || 0,
      status: status || "in-progress",
      priority: priority || "medium",
    });

    // Recalculate total hours
    const allUpdates = await DailyUpdate.find({ intern });

    const totalHours = allUpdates.reduce(
      (sum, item) => sum + (item.hoursWorked || 0),
      0
    );

    await Intern.findByIdAndUpdate(intern, {
      totalHoursWorked: totalHours,
    });

    const populated = await DailyUpdate.findById(update._id)
      .populate("intern", "fullName photo")
      .populate("team", "name color")
      .populate("project", "name");

    return res.status(201).json({
      success: true,
      data: populated,
    });

  } catch (error) {
    console.error("Create Update Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// अपडेट एडिट
export const updateUpdate = async (req, res) => {
  try {
    const { date, team, project, module: mod, task, description, hoursWorked, status, priority, remarks } = req.body;

    const updateData = { team, project, module: mod, task, description, status, priority, remarks };
    if (date) updateData.date = new Date(date);
    if (hoursWorked !== undefined) updateData.hoursWorked = hoursWorked;

    const update = await DailyUpdate.findByIdAndUpdate(req.params.id, updateData, {
      new: true, runValidators: true
    }).populate('intern', 'fullName photo')
      .populate('team', 'name color')
      .populate('project', 'name')
      .lean();

    if (!update) {
      return res.status(404).json({ success: false, message: 'अपडेट सापडला नाही' });
    }

    // इंटर्नचे totalHoursWorked रिकॅल्क्युलेट
    const allUpdates = await DailyUpdate.find({ intern: update.intern });
    const totalHours = allUpdates.reduce((sum, u) => sum + (u.hoursWorked || 0), 0);
    await Intern.findByIdAndUpdate(update.intern, { totalHoursWorked: totalHours });

    res.json({ success: true, data: update });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// अपडेट हटवा
export const deleteUpdate = async (req, res) => {
  try {
    const update = await DailyUpdate.findByIdAndDelete(req.params.id);
    if (!update) {
      return res.status(404).json({ success: false, message: 'अपडेट सापडला नाही' });
    }

    // इंटर्नचे totalHoursWorked रिकॅल्क्युलेट
    const allUpdates = await DailyUpdate.find({ intern: update.intern });
    const totalHours = allUpdates.reduce((sum, u) => sum + (u.hoursWorked || 0), 0);
    await Intern.findByIdAndUpdate(update.intern, { totalHoursWorked: totalHours });

    res.json({ success: true, message: 'अपडेट हटवला' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
};