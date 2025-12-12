import React, { useState } from 'react';
import { useSimulationStore } from '../../stores/simulationStore';

const TimelapseCapture: React.FC = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const { playState } = useSimulationStore();

  // TODO: Implement real FFmpeg WASM integration
  // This is a placeholder that demonstrates the structure
  const startRecording = async () => {
    try {
      console.log('🎬 Starting timelapse capture...');
      
      // TODO: Initialize FFmpeg WASM
      // const { FFmpeg } = await import('@ffmpeg/ffmpeg');
      // const ffmpeg = new FFmpeg();
      // await ffmpeg.load();
      
      setIsRecording(true);
      setRecordingTime(0);
      
      // Start recording timer
      const timer = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
      
      // TODO: Start capturing frames from canvas
      // const canvas = document.querySelector('canvas');
      // const stream = canvas.captureStream(30); // 30 FPS
      
      // Store timer for cleanup
      (window as any).recordingTimer = timer;
      
    } catch (error) {
      console.error('Failed to start recording:', error);
    }
  };

  const stopRecording = async () => {
    try {
      console.log('🛑 Stopping timelapse capture...');
      
      // Clear recording timer
      if ((window as any).recordingTimer) {
        clearInterval((window as any).recordingTimer);
        delete (window as any).recordingTimer;
      }
      
      setIsRecording(false);
      
      // TODO: Process recorded frames with FFmpeg
      // const blob = new Blob(recordedChunks, { type: 'video/webm' });
      // const url = URL.createObjectURL(blob);
      
      // TODO: Create download link
      // const a = document.createElement('a');
      // a.href = url;
      // a.download = `timelapse-${Date.now()}.webm`;
      // a.click();
      
      // For now, just simulate the download
      const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
      console.log(`📹 Timelapse saved: timelapse-${timestamp}.webm (mock)`);
      
      setRecordingTime(0);
      
    } catch (error) {
      console.error('Failed to stop recording:', error);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div>
      <h4 className="text-sm font-medium text-gray-700 mb-2">Timelapse Capture</h4>
      
      <div className="space-y-2">
        {!isRecording ? (
          <button
            onClick={startRecording}
            disabled={playState === 'stopped'}
            className="w-full btn btn-primary"
          >
            🎬 Start Recording
          </button>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">
                Recording: {formatTime(recordingTime)}
              </span>
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            </div>
            <button
              onClick={stopRecording}
              className="w-full btn btn-danger"
            >
              🛑 Stop Recording
            </button>
          </div>
        )}
      </div>
      
      <div className="mt-2 text-xs text-gray-500">
        💡 <strong>TODO:</strong> Implement FFmpeg WASM for real video encoding
      </div>
    </div>
  );
};

export default TimelapseCapture;
