import prisma from "../prisma.js";

export const createReminder = async (req, res) => {
  try {
    const { medicine, time } = req.body;

    const reminder = await prisma.reminder.create({
      data: {
        medicine,
        time,
        userId: req.user.userId
      }
    });

    res.json(reminder);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error creating reminder" });
  }
};

export const getMyReminders = async (req, res) => {
  try {
    const reminders = await prisma.reminder.findMany({
      where: {
        userId: req.user.userId
      }
    });

    res.json(reminders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching reminders" });
  }
};