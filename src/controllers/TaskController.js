import { User } from "../model/User.js";
import { Task } from "../model/Task.js";
import { Notification } from "../model/Notification.js";
import { sendPushNotification } from "../services/notification.service.js";
import { sendNotification } from "../config/onesignal.js";

export const createtask = async (req, res, next) => {
  const UserId = req.user.id;
  const user = await User.findById(UserId);
   if (!user) {
      return res.status(404).json({
        message: "User not found",
        status: "not found",
        success: false,
        
      });
    }

  const token = user.token;
  const userrole = user.role;

  if (userrole !== "User") {
    return res.status(403).json({
      message: "Only users with role 'User' can create tasks",
      success: false,
      status: "forbidden",
    });
  } else {
    try {
      const { title, description } = req.body;

      if (!title) {
        return res.status(400).json({
          error: "Title is required",
          status: "bad request",
          success: false,
        });
      }

      const task = await Task.create({
        title,
        description,
        createdby: UserId,
      });

      if (token) {
        try {
          const notification = await sendPushNotification(
            token,
            "New Task Created",
            `Task "${title}" has been created.`,
          );

          console.log("Notification response:", notification);

          if (notification) {
            await Notification.create({
              sender: UserId,
              receiver: UserId,
              type: "task_created",
            });
          }
        } catch (error) {
          console.error("Error sending push notification:", error);
        }
      }

      await User.updateOne({ _id: UserId }, { $inc: { taskcount: 1 } });

      res.status(201).json({
        message: "Task created successfully",
        task,
        success: true,
        status: "created",
      });
    } catch (error) {
      next(error);
    }
  }
};

export const gettasks = async (req, res, next) => {
  try {
    const UserId = req.user.id;

    const user = await User.findById(UserId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
        status: "not found",
        success: false,
      });
    }
    const tasks = await Task.find({ createdby: UserId });

    if (tasks.length === 0) {
      return res.status(404).json({
        message: "No tasks found for this user",
        status: "not found",
        success: false,
      });
    }
    res.status(200).json({
      tasks,
      message: "Tasks retrieved successfully",
      status: "success",
    });
  } catch (error) {
    next(error);
  }
};

export const updatetask = async (req, res, next) => {
  const UserId = req.user.id;
  const user = await User.findById(UserId);

   if (!user) {
      return res.status(404).json({
        message: "User not found",
        status: "not found",
        success: false,
      });
    }
  const userrole = user.role;


  if (userrole !== "Admin" && userrole !== "User") {
    return res.status(403).json({
      message: "Only users with role 'Admin' or 'User' can update tasks",
      success: false,
      status: "forbidden",
    });
  } else {
    try {
      const { taskid } = req.params;
      const { title, description, status } = req.body;
      const allowedStatuses = ["pending", "in-progress", "completed"];
      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          error: "Invalid status value",
          message: "allowed values are: pending, in-progress, completed",
        });
      }

      const task = await Task.findOne({ _id: taskid });
      if (!task) {
        return res.status(404).json({
          error: "Task not found",
          status: "not found",
          success: false,
        });
      }

      const update = {};
      if (title) update.title = title;
      if (description) update.description = description;
      if (status) update.status = status;

      const Updatedtask = await Task.findOneAndUpdate(
        { _id: taskid },
        { $set: update, updatedby: UserId },
        { new: true },
      );

      if (Updatedtask && status === "completed") {
        await User.updateOne(
          { _id: task.createdby },
          { $inc: { taskcount: -1 } },
        );
      }

      const receiver = user.role === "Admin" ? "User" : "Admin";
      const Adminuser =await User.findOne({role:"Admin"});

      const sendnotification = async (token) => {
      if (token) {
        
        try {
          const notification = await sendPushNotification(
            token,
            "Task Updated",
            `Task "${title}" has been updated by ${user.name} (${user.role}).`,
          );
          console.log("Notification response:", notification);
          if (notification) {
            await Notification.create({
              sender: UserId,
              receiver: task.createdby,
              type: "task_updated",
            });
          }
        } catch (error) {
          res.status(500).json({
            error: "Error sending push notification",
            status: "error",
            success: false,
          });
        }
      }
    }

      if (receiver === "User") {
        await sendnotification(process.env.Firebase_Token);
      }else{
        await sendnotification(process.env.Firebase_Token);
      }

      res.status(200).json({
        message: "Task updated successfully",
        task: Updatedtask,
        status: "success",
        success: true,
      });
    } catch (error) {
      next(error);
    }
  }
};

export const updatetaskonesignal = async (req, res, next) => {
  const UserId = req.user.id;
  const user = await User.findById(UserId);

  if(!user){
    return res.status(404).json({
      message:"User not Found",
      status:"not found",
      success:false,
    });
  };
  const userrole = user.role;

  if (userrole !== "Admin" && userrole !== "User") {
    return res.status(403).json({
      message: "Only users with role 'Admin' or 'User' can update tasks",
      success: false,
      status: "forbidden",
    });
  } else {
    try {
      const { taskid } = req.params;
      const { title, description, status } = req.body;

      const allowedStatuses = ["pending", "in-progress", "completed"];
      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          error: "Invalid status value",
          message: "allowed values are: pending, in-progress, completed",
        });
      }

      const task = await Task.findOne({ _id: taskid });
      if (!task) {
        return res.status(404).json({
          error: "Task not found",
          status: "not found",
          success: false,
        });
      }

      const update = {};
      if (title) update.title = title;
      if (description) update.description = description;
      if (status) update.status = status;

      const Updatedtask = await Task.findOneAndUpdate(
        { _id: taskid },
        { $set: update, updatedby: UserId },
        { new: true },
      );

      if (Updatedtask && status === "completed") {
        await User.updateOne(
          { _id: task.createdby },
          { $inc: { taskcount: -1 } },
        );
      }

      const receiver = user.role === "Admin" ? "User" : "Admin";
      const Adminuser =await User.findOne({role:"Admin"});

      const sendnotification = async (receiverId) => {
        try {
          const receiverId = "978a844a-dfe9-45ed-9dfa-657f54bafe31";

          const notification = await sendNotification({
            receiverid: receiverId,
            title: "Task Updated",
            message: `${user.role} updated task: ${task.title}`,
            data: { taskId: task._id },
          });
          console.log("Notification response:", notification,"sent to ",receiver);
          if (notification) {
            await Notification.create({
              sender: UserId,
              receiver: task.createdby,
              type: "task_updated",
            });
          }
        } catch (error) {
          res.status(500).json({
            error: "Error sending push notification",
            status: "error",
            success: false,
          });
        }
      };
      
      if (receiver === "User") {
        await sendnotification(task.createdby);
      }else{
        await sendnotification(Adminuser._id);
      }

      res.status(200).json({
        message: "Task updated successfully",
        task: Updatedtask,
        status: "success",
        success: true,
      });
    } catch (error) {
      next(error);
    }
  }
};
