import { useState, useEffect, useRef, useCallback } from 'react';
import * as faceapi from 'face-api.js';

const MODEL_SOURCES = [
  'https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@master/weights',
  'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights',
];

/** face-api default is 0.6 — slightly relaxed for webcam lighting differences */
const MATCH_THRESHOLD = 0.58;

const DETECTOR_OPTIONS = new faceapi.TinyFaceDetectorOptions({
  inputSize: 320,
  scoreThreshold: 0.4,
});

async function loadModelsFromUri(baseUrl) {
  await Promise.all([
    faceapi.nets.tinyFaceDetector.loadFromUri(baseUrl),
    faceapi.nets.faceLandmark68Net.loadFromUri(baseUrl),
    faceapi.nets.faceRecognitionNet.loadFromUri(baseUrl),
  ]);
}

function normalizeDescriptor(d) {
  if (!d) return null;
  const arr = d instanceof Float32Array ? Array.from(d) : Array.isArray(d) ? d : null;
  if (!arr || arr.length < 128) return null;
  return new Float32Array(arr.slice(0, 128));
}

export function useFaceApi() {
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const registryRef = useRef([]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      for (const url of MODEL_SOURCES) {
        try {
          await loadModelsFromUri(url);
          if (mounted) {
            setModelsLoaded(true);
            setLoading(false);
            setError(null);
          }
          return;
        } catch (e) {
          console.warn(`Face models failed from ${url}`, e);
        }
      }
      if (mounted) {
        setError('AI models failed to load. Check internet and refresh.');
        setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const buildMatcher = useCallback((students) => {
    if (!students?.length) {
      registryRef.current = [];
      return [];
    }

    const registry = students
      .filter((s) => s.faceDescriptors?.length)
      .map((s) => {
        const id = String(s._id);
        const descriptors = s.faceDescriptors
          .map(normalizeDescriptor)
          .filter(Boolean);
        return { id, name: s.name, descriptors };
      })
      .filter((entry) => entry.descriptors.length > 0);

    registryRef.current = registry;
    return registry;
  }, []);

  const detectFace = useCallback(
    async (video) => {
      if (!modelsLoaded || !video || video.readyState < 2) return null;
      return faceapi
        .detectSingleFace(video, DETECTOR_OPTIONS)
        .withFaceLandmarks()
        .withFaceDescriptor();
    },
    [modelsLoaded]
  );

  const getDescriptor = useCallback(
    async (video) => {
      const detection = await detectFace(video);
      return detection?.descriptor || null;
    },
    [detectFace]
  );

  /** Compare live face against every stored sample — most reliable for our DB format */
  const matchFace = useCallback((descriptor) => {
    const query = normalizeDescriptor(descriptor);
    if (!query || !registryRef.current.length) {
      return { matched: false, closestDistance: null };
    }

    let best = { studentId: null, distance: Infinity, name: '' };

    for (const entry of registryRef.current) {
      for (const stored of entry.descriptors) {
        const distance = faceapi.euclideanDistance(query, stored);
        if (distance < best.distance) {
          best = { studentId: entry.id, distance, name: entry.name };
        }
      }
    }

    const confidence = Math.max(
      0,
      Math.min(100, Math.round((1 - best.distance / MATCH_THRESHOLD) * 100))
    );

    if (!best.studentId || best.distance > MATCH_THRESHOLD) {
      return {
        matched: false,
        closestDistance: best.distance,
        closestName: best.name,
      };
    }

    return {
      matched: true,
      studentId: best.studentId,
      distance: best.distance,
      confidence,
      name: best.name,
    };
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
    MATCH_THRESHOLD,
    registeredCount: () => registryRef.current.length,
  };
}
