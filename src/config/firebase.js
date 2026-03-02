import  admin from "firebase-admin";
import fs from "fs";
// import serviceAccount  from "../utils/service-account-file.json";

const serviceAccount = JSON.parse(
  fs.readFileSync(new URL("../utils/service-account-file.json", import.meta.url))
);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

export default admin;