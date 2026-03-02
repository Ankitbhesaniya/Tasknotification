import express from "express";
import { errorHandler } from "./middlewares/errorhandler.js";
import router from "./routes/User.js";
import taskRouter from "./routes/Task.js";


const app = express();
app.use(express.json());
app.use('/api/users', router);
app.use('/api/task', taskRouter);
app.use(errorHandler);


export default app;