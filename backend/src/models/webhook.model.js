import mongoose from "mongoose";

const webhookSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    url: {
      type: String,
      required: true,
      trim: true,
    },

    method: {
      type: String,
      enum: ["POST", "GET", "PUT", "PATCH", "DELETE"],
      default: "POST",
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    secret: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);




const Webhook = mongoose.model("Webhook", webhookSchema);
console.log("Webhook Model:", Webhook);


export default Webhook;