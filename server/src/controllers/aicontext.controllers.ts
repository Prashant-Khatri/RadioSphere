import { spawn } from "child_process";
import { Request, Response } from "express";
import { analyzeRadioAudio } from "../services/geminiService.js";
import ffmpegStatic from "ffmpeg-static";

const MIN_AUDIO_BYTES = 16_000;
export const activeSessions = new Map();

const GEMINI_TIMEOUT_MS = 30_000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
            reject(new Error("GEMINI_TIMEOUT"));
        }, ms);

        promise
            .then((value) => {
                clearTimeout(timer);
                resolve(value);
            })
            .catch((err) => {
                clearTimeout(timer);
                reject(err);
            });
    });
}

export function cleanupSession(userId: string) {
    const session = activeSessions.get(userId);
    if (!session) return;

    clearTimeout(session.timeoutId);
    session.ffmpeg.kill("SIGKILL");
    activeSessions.delete(userId);
}

export const startRecording = async (req: Request, res: Response) => {
    try {
        const userId = req.userId
        const { stationUrl } = req.body;
        if (!userId) {
            return res.status(400).json({
                success: false,
                message: "User must be login"
            })
        }
        if (!stationUrl) {
            return res.status(400).json({
                success: false,
                message: "Stream Url not found"
            })
        }
        if (!ffmpegStatic) {
            return res.status(500).json({
                success: false,
                message: "FFmpeg binary not found on server",
            });
        }
        if (activeSessions.has(userId)) {
            cleanupSession(userId);
        }
        const ffmpegPath = ffmpegStatic as unknown as string;
        console.log(`[FFmpeg start] user=${userId}, url=${stationUrl}`);

        const ffmpeg = spawn(ffmpegPath, [
            "-user_agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
            "-rw_timeout", "10000000", 
            "-reconnect", "1",
            "-reconnect_streamed", "1",
            "-reconnect_delay_max", "5",
            "-loglevel", "warning",    
            "-i", stationUrl,
            "-t", "100",
            "-vn",
            "-ac", "1",
            "-b:a", "64k",
            "-f", "mp3",
            "pipe:1",
        ]);

        const chunks: Buffer[] = [];

        ffmpeg.stdout.on("data", (chunk) => {
            chunks.push(chunk);
        });
        ffmpeg.stderr.on("data", (data) => {
            console.log(`[FFmpeg stderr] user=${userId}:`, data.toString().trim());
        });

        ffmpeg.on("close", (code) => {
            console.log(`[FFmpeg closed] user=${userId}, code=${code}, bytes=${Buffer.concat(chunks).length}`);
        });

        ffmpeg.on("error", (err) => {
            console.error(`[FFmpeg error] user=${userId}:`, err.message);
            cleanupSession(userId);
        });
        const timeoutId = setTimeout(() => {
            if (activeSessions.has(userId)) {
                console.warn(`[FFmpeg timeout] Auto-cleaning user=${userId}`);
                cleanupSession(userId);
            }
        }, 40_000);

        activeSessions.set(userId, {
            ffmpeg,
            chunks,
            timeoutId,
            startedAt: Date.now(),
        });
        return res.status(200).json({
            success: true,
            message: "Recording started"
        });
    } catch (error) {
        if (error instanceof Error) {
            console.log("Error in recording start : ", error)
            return res.status(500).json({
                success: false,
                message: error.message
            })
        }
    }
}

export const cancelRecording = async (req: Request, res: Response) => {
    try {
        const userId = req.userId
        if (!userId) {
            return res.status(400).json({
                success: false,
                message: "User must be logged-in"
            })
        }
        if (activeSessions.has(userId)) {
            cleanupSession(userId)
        }
        return res.status(200).json({
            success: true,
            message: "Recording Cancelled"
        })
    } catch (error) {
        if (error instanceof Error) {
            console.log("Error in recording cancel : ", error.message)
            return res.status(500).json({
                success: false,
                message: "Error in canceling recording"
            })
        }
    }
}

export const sendRecording = async (req: Request, res: Response) => {
    try {
        const userId = req.userId
        if (!userId) {
            return res.status(400).json({
                success: false,
                message: "User must be logged-in"
            })
        }
        const session = activeSessions.get(userId)
        if (!session) {
            return res.status(400).json({
                success: false,
                message: "Unable to analyze recording. Please try again."
            })
        }
        const audioBuffer = Buffer.concat(session.chunks)
        cleanupSession(userId);
        if (audioBuffer.length < MIN_AUDIO_BYTES) {
            return res.status(400).json({
                success: false,
                message: "Send a bit longer clip to capture enough audio.",
            });
        }
        const result = await withTimeout(
            analyzeRadioAudio(audioBuffer),
            GEMINI_TIMEOUT_MS
        );
        return res.status(200).json({
            success: true,
            message: "Audio analised successfully",
            result
        })
    } catch (error) {
        if (error instanceof Error && error.message === "GEMINI_TIMEOUT") {
            return res.status(504).json({
                success: false,
                message: "Analysis timed out. Please try again.",
            });
        }
        if (error instanceof Error) {
            console.log("Error in recording send : ", error)
            return res.status(500).json({
                success: false,
                message: "Free AI Quota exceeded. Please try again later."
            })
        }
    }
}