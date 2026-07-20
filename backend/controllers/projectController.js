import Project from "../models/Project.js";
import Team from "../models/Team.js";
import Intern from "../models/Intern.js";

// ==========================================
// GET ALL PROJECTS
// ==========================================

export const getProjects = async (req, res) => {
  try {
    const {
      search,
      status,
      team,
      priority,
      page = 1,
      limit = 20,
    } = req.query;

    const currentPage = Number(page);
    const pageLimit = Number(limit);

    const filter = {};

    // Search by project name or client
    if (search) {
      filter.$or = [
        {
          name: {
            $regex: search,
            $options: "i",
          },
        },
        {
          client: {
            $regex: search,
            $options: "i",
          },
        },
      ];
    }

    // Filters
    if (status) {
      filter.status = status;
    }

    if (team) {
      filter.team = team;
    }

    if (priority) {
      filter.priority = priority;
    }

    const total = await Project.countDocuments(filter);

    const projects = await Project.find(filter)
      .populate("team", "name color icon")
      .sort("-createdAt")
      .skip((currentPage - 1) * pageLimit)
      .limit(pageLimit)
      .lean();

    // Get assigned interns for every project
    const projectsWithInterns = await Promise.all(
      projects.map(async (project) => {
        const interns = await Intern.find({
          currentProject: project._id,
        })
          .select("fullName photo status")
          .lean();

        return {
          ...project,
          assignedInterns: interns,
        };
      })
    );

    res.json({
      success: true,

      data: projectsWithInterns,

      pagination: {
        page: currentPage,
        limit: pageLimit,
        total,
        pages: Math.ceil(total / pageLimit),
      },
    });
  } catch (error) {
    console.error("Error fetching projects:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// GET PROJECT BY ID
// ==========================================

export const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate(
        "team",
        "name color icon description"
      )
      .lean();

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "प्रोजेक्ट सापडला नाही",
      });
    }

    const interns = await Intern.find({
      currentProject: project._id,
    })
      .populate("team", "name color")
      .lean();

    res.json({
      success: true,

      data: {
        ...project,
        assignedInterns: interns,
      },
    });
  } catch (error) {
    console.error("Error fetching project:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// CREATE PROJECT
// ==========================================

export const createProject = async (req, res) => {
  try {
    const {
      name,
      client,
      description,
      team,
      deadline,
      priority,
      status,
      progress,
      repoLink,
    } = req.body;

    // Check team exists
    const teamExists = await Team.findById(team);

    if (!teamExists) {
      return res.status(400).json({
        success: false,
        message: "टीम सापडली नाही",
      });
    }

    const projectData = {
      name,
      client,
      description,
      team,

      deadline: deadline
        ? new Date(deadline)
        : undefined,

      priority,
      status,

      progress: progress || 0,

      repoLink: repoLink || "",
    };

    // Upload repository file
    if (req.file) {
      projectData.repoFile = `/uploads/${req.file.filename}`;

      projectData.repoFileName =
        req.file.originalname;
    }

    const project = await Project.create(
      projectData
    );

    const populatedProject =
      await Project.findById(project._id)
        .populate(
          "team",
          "name color icon"
        )
        .lean();

    res.status(201).json({
      success: true,
      data: populatedProject,
    });
  } catch (error) {
    console.error("Error creating project:", error);

    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// UPDATE PROJECT
// ==========================================

export const updateProject = async (req, res) => {
  try {
    const {
      name,
      client,
      description,
      team,
      deadline,
      priority,
      status,
      progress,
      repoLink,
    } = req.body;

    // Check team exists if team is being updated
    if (team) {
      const teamExists = await Team.findById(team);

      if (!teamExists) {
        return res.status(400).json({
          success: false,
          message: "टीम सापडली नाही",
        });
      }
    }

    const updateData = {
      name,
      client,
      description,
      team,
      priority,
      status,
      progress,
      repoLink,
    };

    // Update deadline only if provided
    if (deadline) {
      updateData.deadline = new Date(deadline);
    }

    // Update uploaded repository file
    if (req.file) {
      updateData.repoFile =
        `/uploads/${req.file.filename}`;

      updateData.repoFileName =
        req.file.originalname;
    }

    const project =
      await Project.findByIdAndUpdate(
        req.params.id,
        updateData,
        {
          new: true,
          runValidators: true,
        }
      )
        .populate(
          "team",
          "name color icon"
        )
        .lean();

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "प्रोजेक्ट सापडला नाही",
      });
    }

    res.json({
      success: true,
      data: project,
    });
  } catch (error) {
    console.error("Error updating project:", error);

    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// DELETE PROJECT
// ==========================================

export const deleteProject = async (req, res) => {
  try {
    const project =
      await Project.findByIdAndDelete(
        req.params.id
      );

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "प्रोजेक्ट सापडला नाही",
      });
    }

    // Remove project from assigned interns
    await Intern.updateMany(
      {
        currentProject: req.params.id,
      },
      {
        $unset: {
          currentProject: 1,
        },
      }
    );

    res.json({
      success: true,
      message: "प्रोजेक्ट यशस्वीरित्या हटवला",
    });
  } catch (error) {
    console.error("Error deleting project:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};