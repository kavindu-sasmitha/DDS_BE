"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteShortVideo = exports.updateShortVideo = exports.getSingleVideo = exports.getAllShortVideos = exports.addShortVideo = void 0;
const videos_1 = require("../models/videos");
//add video
const addShortVideo = async (req, res) => {
    try {
        const video = await videos_1.Video.create(req.body);
        res.status(201).json({ message: "Driving short tutorial added..!", data: video });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Fail to create video card", error: err.message });
    }
};
exports.addShortVideo = addShortVideo;
//get all video
const getAllShortVideos = async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 6;
    const skip = (page - 1) * limit;
    try {
        const videos = await videos_1.Video.find()
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);
        const totalDataCount = await videos_1.Video.countDocuments();
        res.status(200).json({
            message: "Driving tutorial clips data",
            data: videos,
            totalPage: Math.ceil(totalDataCount / limit),
            totalDataCount,
            page
        });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to fetch driving short videos", error: err.message });
    }
};
exports.getAllShortVideos = getAllShortVideos;
const getSingleVideo = async (req, res) => {
    const { id } = req.params;
    try {
        const video = await videos_1.Video.findById(id);
        if (!video) {
            return res.status(404).json({ message: "Video clip not found" });
        }
        res.status(200).json({ message: "Video clip retrieved successfully!", data: video });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to fetch video details", error: err.message });
    }
};
exports.getSingleVideo = getSingleVideo;
//update video
const updateShortVideo = async (req, res) => {
    const { id } = req.params;
    try {
        const updatedVideo = await videos_1.Video.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
        if (!updatedVideo) {
            return res.status(404).json({ message: "Video clip not found" });
        }
        res.status(200).json({ message: "Driving tutorial updated successfully!", data: updatedVideo });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to update video details", error: err.message });
    }
};
exports.updateShortVideo = updateShortVideo;
//delete video
const deleteShortVideo = async (req, res) => {
    const { id } = req.params;
    try {
        const deletedVideo = await videos_1.Video.findByIdAndDelete(id);
        if (!deletedVideo) {
            return res.status(404).json({ message: "Video clip not found" });
        }
        res.status(200).json({ message: "Driving tutorial deleted successfully!" });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to delete video clip", error: err.message });
    }
};
exports.deleteShortVideo = deleteShortVideo;
