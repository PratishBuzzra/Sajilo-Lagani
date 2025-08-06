// services/MessageService.js
import { Message } from "./model/message.js";

class MessageService {
  constructor(io) {
    this.io = io;
  }

  handleSocketEvents() {
    this.io.on("connection", (socket) => {
      console.log(`Client connected: ${socket.id}`);

      /**
       * Join chat: get history between two users
       * data = { senderId, receiverId }
       */
      socket.on("join-chat", async ({ senderId, receiverId }) => {
        try {
          const messages = await Message.find({
            $or: [
              { senderId, receiverId },
              { senderId: receiverId, receiverId: senderId },
            ],
          }).sort({ createdAt: 1 }); // Oldest first

          socket.emit("chat-history", messages);
        } catch (error) {
          console.error("Error fetching messages:", error.message);
        }
      });

      /**
       * Send message and store it
       * data = { senderId, receiverId, message }
       */
      socket.on("send-message", async ({ senderId, receiverId, message }) => {
        try {
          const savedMessage = await Message.create({
            senderId,
            receiverId,
            message,
          });

          // Emit to receiver if online
          this.io.emit(`receive-message-${receiverId}`, savedMessage);

          // Optionally notify sender (acknowledgement)
          socket.emit("message-sent", savedMessage);
        } catch (error) {
          console.error("Error saving message:", error.message);
        }
      });

      socket.on("disconnect", () => {
        console.log(`Client disconnected: ${socket.id}`);
      });
    });
  }
}

export default MessageService;
