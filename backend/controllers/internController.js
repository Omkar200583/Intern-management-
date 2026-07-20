import Intern from "../models/Intern.js";
import Team from "../models/Team.js";
import DailyUpdate from "../models/DailyUpdate.js";

// ==========================================
// GET ALL INTERNS
// ==========================================

export const getInterns = async (req, res) => {
  try {
    const {
      search,
      status,
      team,
      page = 1,
      limit = 20,
      sort = "-createdAt",
    } = req.query;

    const filter = {};

    // Search by name, email, or college
    if (search) {
      filter.$or = [
        {
          fullName: {
            $regex: search,
            $options: "i",
          },
        },
        {
          email: {
            $regex: search,
            $options: "i",
          },
        },
        {
          college: {
            $regex: search,
            $options: "i",
          },
        },
      ];
    }

    // Filter by status
    if (status) {
      filter.status = status;
    }

    // Filter by team
    if (team) {
      filter.team = team;
    }

    const total = await Intern.countDocuments(filter);

    const interns = await Intern.find(filter)
      .populate("team", "name color icon")
      .populate("currentProject", "name status")
      .sort(sort)
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit))
      .lean();

    res.json({
      success: true,
      data: interns,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    console.error("Error fetching interns:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// GET INTERNS BY TEAM
// ==========================================

export const getInternsByTeam = async (req, res) => {
  try {
    const interns = await Intern.find({
      team: req.params.teamId,
    })
      .populate("team", "name color icon")
      .populate("currentProject", "name status")
      .sort("-createdAt")
      .lean();

    res.json({
      success: true,
      data: interns,
    });
  } catch (error) {
    console.error("Error fetching interns by team:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// GET INTERN BY ID
// ==========================================

export const getInternById = async (req, res) => {
  try {
    const intern = await Intern.findById(req.params.id)
      .populate("team", "name color icon description")
      .populate("currentProject", "name description status progress")
      .lean();

    if (!intern) {
      return res.status(404).json({
        success: false,
        message: "इंटर्न सापडला नाही",
      });
    }

    // Get daily updates
    const updates = await DailyUpdate.find({
      intern: intern._id,
    })
      .populate("project", "name")
      .sort("-date")
      .lean();

    // Calculate statistics
    const completedTasks = updates.filter(
      (update) => update.status === "completed"
    ).length;

    const pendingTasks = updates.filter(
      (update) => update.status !== "completed"
    ).length;

    const totalHours = updates.reduce(
      (sum, update) => sum + (update.hoursWorked || 0),
      0
    );

    // Last 7 days updates
    const weekAgo = new Date();

    weekAgo.setDate(weekAgo.getDate() - 7);

    const weeklyUpdates = updates.filter(
      (update) => new Date(update.date) >= weekAgo
    );

    const weeklyHours = weeklyUpdates.reduce(
      (sum, update) => sum + (update.hoursWorked || 0),
      0
    );

    res.json({
      success: true,

      data: {
        intern,

        updates,

        stats: {
          completedTasks,
          pendingTasks,
          totalHours,
          weeklyHours,
          totalUpdates: updates.length,
          weeklyUpdates: weeklyUpdates.length,
        },
      },
    });
  } catch (error) {
    console.error("Error fetching intern:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// CREATE INTERN
// ==========================================

export const createIntern = async (req, res) => {
  try {
    const {
      fullName,
      email,
      phone,
      college,
      joiningDate,
      endDate,
      team,
      designation,
      skills,
      currentProject,
      currentModule,
      currentTask,
      status,
      notes,
    } = req.body;

    // Check duplicate email
    const existingEmail = await Intern.findOne({
      email,
    });

    if (existingEmail) {
      return res.status(400).json({
        success: false,
        message: "हा ईमेल आधीच नोंदवलेला आहे",
      });
    }

    // Check team exists
    const teamExists = await Team.findById(team);

    if (!teamExists) {
      return res.status(400).json({
        success: false,
        message: "टीम सापडली नाही",
      });
    }

    // Upload photo
    const photo = req.file
      ? `/uploads/${req.file.filename}`
      : "";

    // Convert skills to array
    const formattedSkills = skills
      ? Array.isArray(skills)
        ? skills
        : skills
            .split(",")
            .map((skill) => skill.trim())
            .filter(Boolean)
      : [];

    const intern = await Intern.create({
      fullName,
      email,
      phone,
      college,

      joiningDate: joiningDate
        ? new Date(joiningDate)
        : new Date(),

      endDate: endDate
        ? new Date(endDate)
        : undefined,

      team,
      designation,

      skills: formattedSkills,

      currentProject: currentProject || null,

      currentModule,
      currentTask,
      status,
      notes,
      photo,
    });

    const populatedIntern = await Intern.findById(intern._id)
      .populate("team", "name color icon")
      .populate("currentProject", "name status")
      .lean();

    res.status(201).json({
      success: true,
      data: populatedIntern,
    });
  } catch (error) {
    console.error("Error creating intern:", error);

    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// UPDATE INTERN
// ==========================================

export const updateIntern = async (req, res) => {
  try {
    const {
      fullName,
      email,
      phone,
      college,
      joiningDate,
      endDate,
      team,
      designation,
      skills,
      currentProject,
      currentModule,
      currentTask,
      status,
      notes,
      performanceScore,
      attendance,
    } = req.body;

    // Check duplicate email
    if (email) {
      const existingEmail = await Intern.findOne({
        email,
        _id: {
          $ne: req.params.id,
        },
      });

      if (existingEmail) {
        return res.status(400).json({
          success: false,
          message: "हा ईमेल आधीच नोंदवलेला आहे",
        });
      }
    }

    const updateData = {
      fullName,
      email,
      phone,
      college,

      joiningDate: joiningDate
        ? new Date(joiningDate)
        : undefined,

      endDate: endDate
        ? new Date(endDate)
        : undefined,

      team,
      designation,
      currentModule,
      currentTask,
      status,
      notes,
    };

    // Update skills
    if (skills !== undefined) {
      updateData.skills = Array.isArray(skills)
        ? skills
        : skills
            .split(",")
            .map((skill) => skill.trim())
            .filter(Boolean);
    }

    // Update project
    if (currentProject !== undefined) {
      updateData.currentProject = currentProject || null;
    }

    // Update performance score
    if (performanceScore !== undefined) {
      updateData.performanceScore = performanceScore;
    }

    // Update attendance
    if (attendance !== undefined) {
      updateData.attendance = attendance;
    }

    // Update photo
    if (req.file) {
      updateData.photo = `/uploads/${req.file.filename}`;
    }

    const intern = await Intern.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("team", "name color icon")
      .populate("currentProject", "name status")
      .lean();

    if (!intern) {
      return res.status(404).json({
        success: false,
        message: "इंटर्न सापडला नाही",
      });
    }

    res.json({
      success: true,
      data: intern,
    });
  } catch (error) {
    console.error("Error updating intern:", error);

    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// DELETE INTERN
// ==========================================

export const deleteIntern = async (req, res) => {
  try {
    const intern = await Intern.findByIdAndDelete(
      req.params.id
    );

    if (!intern) {
      return res.status(404).json({
        success: false,
        message: "इंटर्न सापडला नाही",
      });
    }

    // Delete all daily updates related to intern
    await DailyUpdate.deleteMany({
      intern: req.params.id,
    });

    res.json({
      success: true,
      message: "इंटर्न यशस्वीरित्या हटवला",
    });
  } catch (error) {
    console.error("Error deleting intern:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};