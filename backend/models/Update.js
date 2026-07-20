<<<<<<< HEAD
import mongoose from "mongoose";

const updateSchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      required: [true, "Date is required"],
      default: Date.now,
    },
    intern: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Intern",
      required: [true, "Intern is required"],
    },
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      required: [true, "Team is required"],
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      default: null,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },
    status: {
      type: String,
      enum: ["pending", "in-progress", "completed", "blocked"],
      default: "in-progress",
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    hoursWorked: {
      type: Number,
      default: 0,
      min: 0,
      max: 24,
    },
  },
  { timestamps: true }
);

updateSchema.index({ team: 1, date: -1 });
updateSchema.index({ intern: 1, date: -1 });
updateSchema.index({ project: 1 });

=======
import mongoose from "mongoose";

const updateSchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      required: [true, "Date is required"],
      default: Date.now,
    },
    intern: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Intern",
      required: [true, "Intern is required"],
    },
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      required: [true, "Team is required"],
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      default: null,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },
    status: {
      type: String,
      enum: ["pending", "in-progress", "completed", "blocked"],
      default: "in-progress",
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    hoursWorked: {
      type: Number,
      default: 0,
      min: 0,
      max: 24,
    },
  },
  { timestamps: true }
);

updateSchema.index({ team: 1, date: -1 });
updateSchema.index({ intern: 1, date: -1 });
updateSchema.index({ project: 1 });

>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
export default mongoose.model("Update", updateSchema);