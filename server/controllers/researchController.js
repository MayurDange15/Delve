import mongoose from "mongoose";
import ResearchJob from "../models/ResearchJob.js";
import User from "../models/User.js";
import CreditTransaction from "../models/CreditTransaction.js";
import { executeAgentWorkflow } from "../services/geminiAgentService.js";

export const runWorkflowStream = async (req, res) => {
  const { workflow, query, targetLanguage = "en", title } = req.body;
  const userId = req.user.id;
  const cost = req.deductedCost;

  // Set Server-Sent Events headers
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  const sendEvent = (event, data) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  const executionSteps = [];

  const emitStep = async (agent, stepName, status, payload = null) => {
    const stepObj = { agent, stepName, status, payload, timestamp: new Date() };
    executionSteps.push(stepObj);
    sendEvent("step", stepObj);
  };

  let job = null;

  try {
    if (mongoose.connection.readyState === 1) {
      job = await ResearchJob.create({
        userId,
        workflow,
        title: title || `${workflow}: ${query.slice(0, 30)}...`,
        query,
        targetLanguage,
        creditCost: cost,
        status: "processing",
      });
    }

    sendEvent("init", {
      jobId: job ? job._id : "demo_job_123",
      remainingCredits: req.remainingCredits,
    });

    const { finalReport, citations } = await executeAgentWorkflow({
      workflow,
      query,
      targetLanguage,
      emitStep,
    });

    if (job) {
      job.status = "completed";
      job.finalReport = finalReport;
      job.citations = citations;
      job.steps = executionSteps;
      await job.save();
    }

    sendEvent("complete", {
      jobId: job ? job._id : "demo_job_123",
      finalReport,
      citations,
    });

    res.end();
  } catch (error) {
    console.error("Agent Workflow Execution Error:", error);

    if (job) {
      job.status = "failed";
      job.errorDetails = error.message;
      await job.save();
    }

    if (mongoose.connection.readyState === 1) {
      // Refund credits on engine failure
      await User.findByIdAndUpdate(userId, { $inc: { creditBalance: cost } });
      await CreditTransaction.create({
        userId,
        type: "JOB_REFUND",
        amount: cost,
        balanceAfter: (req.remainingCredits || 0) + cost,
        description: `Refund for failed workflow execution: ${workflow}`,
      });
    }

    sendEvent("error", {
      message: "Agent execution failed. Credits refunded.",
      error: error.message,
    });
    res.end();
  }
};

export const getJobHistory = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(200).json({ success: true, jobs: [] });
    }
    const jobs = await ResearchJob.find({ userId: req.user.id }).sort({
      createdAt: -1,
    });
    return res.status(200).json({ success: true, jobs });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getJobById = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }
    const job = await ResearchJob.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });
    if (!job)
      return res.status(404).json({ success: false, message: "Job not found" });
    return res.status(200).json({ success: true, job });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
