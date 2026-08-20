import jwt from "jsonwebtoken";
import Webhook from "../models/webhook.model.js";

const authMiddleware = async (req, res, next) => {

  console.log("Auth Middleware Invoked");

  try {

    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        success:false,
        message:"Authorization token missing"
      });
    }


    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success:false,
        message:"Invalid authorization format"
      });
    }


    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );


    req.user = decoded;

    next();


  } catch(error){

    console.error(error.message);

    return res.status(401).json({
      success:false,
      message:"Invalid or expired token"
    });

  }

};


export default authMiddleware;