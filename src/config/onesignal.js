import { Segment } from "@onesignal/node-onesignal";
import axios from "axios";
import dotenv from "dotenv";
dotenv.config();

export const sendNotification = async ({receiverId, title, message, data = {} }) => {
  try {
    const response = await axios.post(
      "https://onesignal.com/api/v1/notifications",
      {
        app_id: process.env.ONESIGNAL_APP_ID,
        include_subscription_ids: receiverId,
        email_to: ["ankitbhesaniya29@gmail.com"],
        headings: { en: title },
        contents: { en: message },
        data,
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${process.env.ONESIGNAL_API_KEY}`,
        },
      },
    );

    console.log("Notification sent successfully");
    return response.data;
  } catch (error) {
    console.error("OneSignal Error:", error.response?.data || error.message);
  }
};
