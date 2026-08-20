import mongoose from "mongoose";


const eventSchema = new mongoose.Schema(
  {

    webhook: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Webhook",
      required: true,
    },


    payload: {
      type: Object,
      required: true,
    },


    status: {
      type: String,
      enum: [
        "PENDING",
        "SUCCESS",
        "FAILED",
      ],
      default: "PENDING",
    },


    attempts: {
      type: Number,
      default: 0,
    },


    lastError: {
      type: String,
      default: "",
    },

  },
  {
    timestamps:true,
  }
);


const Event = mongoose.model(
  "Event",
  eventSchema
);


export default Event;