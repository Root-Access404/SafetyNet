import Event from "../models/event.model.js";
import Webhook from "../models/webhook.model.js";
import { sendToQueue } from "../services/rabbitmq.service.js";


const receiveWebhookEvent = async (req, res) => {

  try {

    const { webhookId } = req.params;

    
    console.log("Incoming Webhook Event");
    console.log(req.body);

    const webhook = await Webhook.findById(webhookId);

    if (!webhook) {

      return res.status(404).json({
        success:false,
        message:"Webhook not found"
      });

    }

    const event = await Event.create({
      webhook: webhook._id,
      payload:req.body,
      status:"PENDING"

    });
    
    await sendToQueue(event._id.toString());



    return res.status(201).json({
      success:true,
      message:"Event received successfully",
      event

    });



  } catch(error){
      console.error(error);


    return res.status(500).json({
      success:false,
       message:error.message

    });


  }

};


export {
    receiveWebhookEvent
};