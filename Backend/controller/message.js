// controllers/messageController.js
import { Message } from "../model/message.js";
import mongoose from "mongoose";

export const getChatContacts = async (req, res) => {
  try {
    const userId = req.params.userId.toString(); // normalize userId string

    const messages = await Message.find({
      $or: [{ senderId: userId }, { receiverId: userId }],
    })
      .populate("senderId", "firstName lastName")
      .populate("receiverId", "firstName lastName");

    const contactMap = new Map();

    messages.forEach((msg) => {
      const sender = msg.senderId;
      const receiver = msg.receiverId;

      if (sender._id.toString() !== userId) {
        contactMap.set(sender._id.toString(), sender); // unique by _id
      }

      if (receiver._id.toString() !== userId) {
        contactMap.set(receiver._id.toString(), receiver);
      }
    });

    const contacts = Array.from(contactMap.values()); // all populated user docs

    res.json({ contacts });
  } catch (err) {
    console.error("Error fetching contacts:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
};
