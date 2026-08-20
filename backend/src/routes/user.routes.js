import express from "express";
import {registerUser,loginUser,googleLogin} from "../controllers/user.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/register", registerUser);

router.post("/login", loginUser);

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/google-login", googleLogin);

router.get("/profile",authMiddleware,(req,res)=>{

        res.json({
            success:true,
            message:"Profile accessed"
        });

    }
);

export default router;