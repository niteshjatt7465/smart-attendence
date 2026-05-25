import { useState, useEffect, useRef, useCallback } from 'react';
import * as faceapi from 'face-api.js';

const MODEL_URL = 'https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@master/weights';
const MATCH_THRESHOLD = 0.45;

export function useFaceApi() {
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const labeledDescriptors = useRef(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
        ]);
        if (mounted) {
          setModelsLoaded(true);
          setLoading(false);
        }
      } catch (err) {
        if (mounted) {
          setError('Failed to load AI models');
          setLoading(false);
        }
      }
    };
    load();
    return () => { mounted = false; };
  }, []);

  const buildMatcher = useCallback((students) => {
    if (!students?.length) {
      labeledDescriptors.current = null;
      return null;
    }
    const labeled = students
      .filter((s) => s.faceDescriptors?.length)
      .map((s) => {
        const descriptors = s.faceDescriptors.map((d) => new Float32Array(d));
        return new faceapi.LabeledFaceDescriptors(s._id, descriptors);
      });
    if (!labeled.length) return null;
    labeledDescriptors.current = new faceapi.FaceMatcher(labeled, MATCH_THRESHOLD);
    return labeledDescriptors.current;
  }, []);

  const detectFace = useCallback(async (video) => {
    if (!modelsLoaded || !video) return null;
    return faceapi
      .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 }))
      .withFaceLandmarks()
      .withFaceDescriptor();
  }, [modelsLoaded]);

  const getDescriptor = useCallback(async (video) => {
    const detection = await detectFace(video);
    return detection?.descriptor || null;
  }, [detectFace]);

  const matchFace = useCallback((descriptor) => {
    if (!labeledDescriptors.current || !descriptor) return null;
    const match = labeledDescriptors.current.findBestMatch(descriptor);
    if (match.label === 'unknown' || match.distance > MATCH_THRESHOLD) return null;
    return { studentId: match.label, distance: match.distance, confidence: Math.round((1 - match.distance) * 100) };
  }, []);

  const euclideanDistance = (a, b) => faceapi.euclideanDistance(a, b);

  return {
    modelsLoaded,
    loading,
    error,
    buildMatcher,
    detectFace,
    getDescriptor,
    matchFace,
    euclideanDistance,
    MATCH_THRESHOLD,
  };
}
