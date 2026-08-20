import Webhook from "../models/webhook.model.js";

const createWebhook = async (req, res) => {
  try {
    const { name, url, method, secret } = req.body;

    const webhook = await Webhook.create({
      name,
      url,
      method,
      secret,
      owner: req.user.id,
    });
    console.log("Webhook Created");

    return res.status(201).json({
      success: true,
      message: "Webhook created successfully",
      webhook,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getAllWebhooks = async (req, res) => {
  try {
    const webhooks = await Webhook.find({
      owner: req.user.id,
    });

    return res.status(200).json({
      success: true,
      count: webhooks.length,
      webhooks,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getWebhookById = async (req, res) => {
  try {
    const webhook = await Webhook.findOne({
      _id: req.params.id,
      owner: req.user.id,
    });

    if (!webhook) {
      return res.status(404).json({
        success: false,
        message: "Webhook not found",
      });
    }

    return res.status(200).json({
      success: true,
      webhook,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const updateWebhook = async (req, res) => {
  try {
    const webhook = await Webhook.findOneAndUpdate(
      {
        _id: req.params.id,
        owner: req.user.id,
      },
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!webhook) {
      return res.status(404).json({
        success: false,
        message: "Webhook not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Webhook updated successfully",
      webhook,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const deleteWebhook = async (req, res) => {
  try {
    const webhook = await Webhook.findOneAndDelete({
      _id: req.params.id,
      owner: req.user.id,
    });

    if (!webhook) {
      return res.status(404).json({
        success: false,
        message: "Webhook not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Webhook deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export {
  createWebhook,
  getAllWebhooks,
  getWebhookById,
  updateWebhook,
  deleteWebhook,
};