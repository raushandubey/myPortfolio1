/**
 * Founder Quest Voiceover Generator — Gemini 3.8 Flash TTS Voice Replication
 *
 * Prerequisites:
 *   1. npm install @google/genai
 *   2. Paid Tier (Tier 1+) GEMINI_API_KEY in environment:
 *        $env:GEMINI_API_KEY="your-key"
 *   3. Two 24kHz mono 16-bit WAV clips from the same mic in a quiet room:
 *        - assets/audio/source_audio.wav   (convert from assets/audio/reference-voice.ogg)
 *        - assets/audio/consent_audio.wav  (verbatim Hindi/English consent phrase)
 *      OR pass an existing AI Studio voice ID:
 *        node scripts/generate-voiceovers.mjs --voice-id=voice_xxxxxxxx
 */

import * as fs from "node:fs";
import * as path from "node:path";
import { GoogleGenAI } from "@google/genai";

const AUDIO_DIR = path.resolve("assets/audio");
const SOURCE_WAV = path.join(AUDIO_DIR, "source_audio.wav");
const CONSENT_WAV = path.join(AUDIO_DIR, "consent_audio.wav");

const CHAPTER_SCRIPTS = [
    {
        file: "01-spawn-intro.wav",
        style: "Confident, passionate, visionary Indian tech founder telling his story with warmth and conviction",
        text: "Main hoon Raushan Dubey — Bengaluru ka ek technical founder aur systems architect. Mere Founder Quest mein swagat hai. Jaise hi aap scroll karoge, aap dekhoge kaise 2024 ke solo code experiments se nikal kar, 2025 mein startups ki API latency 30 percent kam karne ke baad, maine 2026 mein Znow aur LocalKart jaise chaar-app quick commerce systems akele architect kiye."
    },
    {
        file: "02-world1-2024.wav",
        style: "Energetic, authentic storyteller voice with pride in early craft",
        text: "Chapter One, 2024 — The Training Grounds. Har bada distributed system single-node fundamentals se shuru hota hai. Yahan maine IBM Cloud ke saath Healthcare Scheduler, Flutter aur Socket.io par real-time weather telemetry, voice-activated Smart AI Calculator, aur TensorFlow par Dubey GPT build kiya."
    },
    {
        file: "03-world2-internships.wav",
        style: "Focused, sharp engineering leader tone highlighting measurable impact",
        text: "Chapter Two, 2025 — Startup Guild Trials. Teen live startups ke saath kaam karke maine real production pressure face kiya. Bluestock Fintech par onboarding A/B tests kiye, Ceeras mein React delivery cycle 25 percent fast kiya, aur Trapigo par N+1 queries aur Redis caching se API latency 30 percent kam ki."
    },
    {
        file: "04-world2-systems.wav",
        style: "Passionate builder voice showcasing shipped real-world products",
        text: "Internships ke saath hi maine paanch live production systems launch kiye — Student Internship Hub sub-two-second AI career scoring ke saath, AdFit AI Next.js 15 aur GPT-4o par, Pulse paanch platforms par 100 millisecond chat sync ke saath, aur Bhaktinama jo aaj bhi live chal raha hai."
    },
    {
        file: "05-world3-znow.wav",
        style: "Bold, visionary, high-conviction founder pitch voice",
        text: "Ab aata hai 2026 ka Boss Arena — Znow! Traditional delivery apps mein coffee 40 minute mein thandi ho jaati hai, aur dark stores 40 lakh rupaye burn karte hain. Isliye maine React Native aur Firebase par chaar unified apps ka Dual-Mode engine banaya — jo Koramangala mein 10 minute ke andar fresh espresso deliver karta hai, zero real-estate capex ke saath."
    },
    {
        file: "06-world3-localkart-gate.wav",
        style: "Inspiring, decisive closing founder tone inviting collaboration",
        text: "Aur LocalKart India ke 15 million kirana stores ko zero commission aur sub-150 millisecond sync ke saath 15-minute digital hubs banata hai. Quest complete hua! Agar aap pre-seed par baat karna chahte hain ya kisi ambitious founding engineer build par kaam kar rahe hain, toh niche Co-Op Gate par connect karte hain."
    }
];

async function getOrCreateVoiceId(ai) {
    const argVoice = process.argv.find(a => a.startsWith("--voice-id="));
    if (argVoice) {
        return argVoice.split("=")[1].trim();
    }

    if (!fs.existsSync(SOURCE_WAV) || !fs.existsSync(CONSENT_WAV)) {
        throw new Error(
            `Missing WAV inputs.\n` +
            `Required:\n` +
            `  1) ${SOURCE_WAV} (24kHz mono 16-bit WAV)\n` +
            `  2) ${CONSENT_WAV} (verbatim Hindi/English consent phrase in same voice & mic)\n` +
            `Or pass --voice-id=voice_... created in Google AI Studio.`
        );
    }

    console.log("Creating replicated voice profile via Gemini 3.8 Flash TTS...");
    const sourceB64 = fs.readFileSync(SOURCE_WAV).toString("base64");
    const consentB64 = fs.readFileSync(CONSENT_WAV).toString("base64");

    const replicatedVoice = await ai.voices.create({
        store: true,
        voice: {
            model: "gemini-3.8-flash-tts",
            type: "replicated",
            display_name: "Raushan Dubey Founder Voice",
            replicated: {
                source_audio: { mime_type: "audio/wav", data: sourceB64 },
                consent_audio: { mime_type: "audio/wav", data: consentB64 }
            }
        }
    });

    console.log(`Created voice ID: ${replicatedVoice.id}`);
    return replicatedVoice.id;
}

async function main() {
    if (!process.env.GEMINI_API_KEY) {
        throw new Error("GEMINI_API_KEY environment variable is not set.");
    }

    const ai = new GoogleGenAI({ httpOptions: { apiVersion: "v1beta" } });
    const voiceId = await getOrCreateVoiceId(ai);

    fs.mkdirSync(AUDIO_DIR, { recursive: true });

    for (const track of CHAPTER_SCRIPTS) {
        console.log(`Synthesizing ${track.file}...`);
        const interaction = await ai.interactions.create({
            model: "gemini-3.8-flash-tts",
            input: [{
                type: "user_input",
                content: [{
                    type: "text",
                    text: track.text,
                    annotations: [{
                        type: "speech_metadata",
                        style: track.style
                    }]
                }]
            }],
            response_format: { type: "audio" },
            generation_config: {
                speech_config: [{ voice: voiceId }]
            }
        });

        const audioB64 = interaction.output_audio?.data;
        if (!audioB64) {
            throw new Error(`No audio data returned for ${track.file}`);
        }
        const outPath = path.join(AUDIO_DIR, track.file);
        fs.writeFileSync(outPath, Buffer.from(audioB64, "base64"));
        console.log(`Saved ${outPath}`);
    }

    const manifestPath = path.join(AUDIO_DIR, "manifest.json");
    if (fs.existsSync(manifestPath)) {
        const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
        manifest.audioReady = true;
        manifest.clonedReady = true;
        manifest.voiceId = voiceId;
        manifest.generatedAt = new Date().toISOString();
        if (manifest.tracks) {
            Object.values(manifest.tracks).forEach(t => {
                t.sourceType = "founder-cloned";
            });
        }
        fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
        console.log(`Updated ${manifestPath} -> clonedReady: true`);
    }

    console.log("All 6 Founder Quest voiceover tracks generated successfully!");
}

main().catch(err => {
    console.error("Voice generation failed:", err.message || err);
    process.exit(1);
});
