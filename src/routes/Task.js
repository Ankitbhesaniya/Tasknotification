import express from 'express';
import { createtask , updatetask,gettasks,updatetaskonesignal } from '../controllers/TaskController.js';
import { validate } from '../middlewares/validate.js';
import { registerSchema} from '../validations/task.validation.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { userOnly , allRoles } from '../middlewares/role.middleware.js';


const router = express.Router();

router.post('/create',authMiddleware,validate(registerSchema), createtask);
router.put('/:taskid', authMiddleware,updatetask);
router.put('/:taskid/onesignal', authMiddleware,updatetaskonesignal);
router.get('/', authMiddleware, gettasks);

export default router;
