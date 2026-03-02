import admin from "../config/firebase.js";
export const sendPushNotification = async (token, title, body) => {

  const message = {
    notification: {
      title,
      body
    },
    token: token
  };

  try {
     const response = await admin.messaging().send(message);
     console.log("Successfully sent message:", response);
     return response;
  } catch (error) {
    console.error("Error sending notification:", error);
  }
};
